#!/usr/bin/env python3
"""Create explicitly labelled consultation copies from audited PDFs.

Requires PyMuPDF. Source PDFs are never rewritten. Original PDF objects, forms,
signatures, attachments and metadata are not imported: only masked raster pages
are placed in a fresh PDF. This deliberately does not claim accessible PDF or
preserved digital signatures. A fresh OCR review is still required afterwards.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess
import tempfile

import pymupdf as fitz

NOTICE = 'Cópia para consulta — dados pessoais removidos. Consulte o original para validação de assinatura.'


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def regular_path(path: Path) -> None:
    current = path.absolute()
    for part in [current, *current.parents]:
        if part.is_symlink():
            raise ValueError('Link simbólico não permitido no acervo de consulta.')


def rectangle(values, width, height, normalized=False):
    numbers=[float(values[key]) for key in ['x','y','width','height']]
    if not all(math.isfinite(value) for value in numbers):
        raise ValueError('Região de ocultação inválida.')
    x,y,w,h=numbers
    if normalized:
        if min(numbers)<0 or x+w>1.001 or y+h>1.001:raise ValueError('Região normalizada fora da página.')
        x,y,w,h=x*width,y*height,w*width,h*height
    if w<=0 or h<=0 or x<-.5 or y<-.5 or x+w>width+.5 or y+h>height+.5:
        raise ValueError('Região fora da página.')
    # PDFKit and Vision use bottom-left origins; PyMuPDF raster coordinates use
    # top-left. Padding covers antialiasing around the detected glyphs/code.
    return fitz.Rect(max(0,x-3),max(0,height-y-h-3),min(width,x+w+3),min(height,height-y+3))


def make_public_copy(source: Path, target: Path, record: dict, barcode_scanner) -> dict:
    regular_path(source);regular_path(target)
    if source.resolve()==target.resolve():raise ValueError('A origem não pode ser sobrescrita.')
    if target.exists():raise FileExistsError('Destino já existe; não é sobrescrito.')
    source_bytes=source.read_bytes()
    if record.get('arquivo')!=source.name or sha(source_bytes)!=record.get('sha256'):
        raise ValueError('Auditoria não corresponde à origem.')
    positions=record.get('posicoes_cpf',[])
    other_positions=record.get('posicoes_outros_dados_pessoais',[])
    expected=record.get('cpf_validaveis_ocorrencias',0)
    if (expected<1 and not other_positions) or len(positions)<expected or record.get('falhas_ocr',0):
        raise ValueError('Auditoria incompleta para saneamento.')
    destination=fitz.open()
    qr_count=0
    signature_regions=0
    try:
        with fitz.open(source) as original:
            if record.get('paginas_ocr_integral')!=original.page_count:
                raise ValueError('A derivação exige OCR integral de todas as páginas.')
            if any(not isinstance(item.get('pagina'),int) or not 1<=item['pagina']<=original.page_count for item in [*positions,*other_positions]):
                raise ValueError('Posição sem página válida.')
            for index,page in enumerate(original):
                if page.rotation!=0 or page.cropbox!=page.mediabox:
                    raise ValueError('Rotação ou recorte exige revisão de coordenadas.')
                width,height=page.rect.width,page.rect.height
                scale=180/72
                pix=page.get_pixmap(matrix=fitz.Matrix(scale,scale),colorspace=fitz.csRGB,alpha=False)
                with tempfile.TemporaryDirectory(prefix='fluir-barcode-') as temp:
                    raster=Path(temp)/'page.png'
                    pix.save(raster)
                    detected=barcode_scanner(raster)
                    codes=detected.get('codigos',[]) if isinstance(detected,dict) else detected
                    signatures=detected.get('assinaturas',[]) if isinstance(detected,dict) else []
                regions=[rectangle(item,width,height) for item in [*positions,*other_positions] if item['pagina']==index+1]
                regions.extend(rectangle(item,width,height,normalized=True) for item in codes)
                regions.extend(rectangle(item,width,height,normalized=True) for item in signatures)
                qr_count+=len(codes)
                signature_regions+=len(signatures)
                for region in regions:
                    pixel_region=(region*fitz.Matrix(scale,scale)).irect
                    pix.set_rect(pixel_region,(0,0,0))
                public_page=destination.new_page(width=width,height=height+38)
                public_page.insert_image(fitz.Rect(0,0,width,height),stream=pix.tobytes('jpeg',jpg_quality=95))
                public_page.insert_htmlbox(fitz.Rect(10,height+3,width-10,height+35),
                    '<div style="font-size:7pt;color:#333">'+NOTICE+'</div>')
        destination.set_metadata({})
        target.parent.mkdir(parents=True,exist_ok=True)
        destination.save(target,garbage=4,deflate=True,clean=True)
    finally:destination.close()
    with fitz.open(target) as result:
        if result.embfile_count() or any(list(page.widgets() or []) for page in result):
            raise ValueError('Objetos de origem inesperados no derivado.')
        if any('Cópia para consulta' not in page.get_text() for page in result):
            raise ValueError('Aviso da cópia de consulta ausente.')
    return {'arquivo':source.name,'sha256_original':record['sha256'],'sha256_consulta':sha(target.read_bytes()),
        'bytes_original':len(source_bytes),'bytes_consulta':target.stat().st_size,
        'cpf_regioes_ocultadas':len(positions),'codigos_ocultados':qr_count,
        'outros_trechos_privacidade_ocultados':len(other_positions),
        'faixas_assinatura_visual_ocultadas':signature_regions,
        'assinatura_original_preservada':False,'pdf_acessivel_confirmado':False,'modo':'raster-com-tarjas-e-aviso'}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,required=True)
    parser.add_argument('--audit',type=Path,required=True,help='JSONL sem números pessoais, gerado pela auditoria nativa.')
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--vision-binary',type=Path,required=True,help='Executável local compilado de audit-documents.swift.')
    parser.add_argument('--include',action='append',default=[],help='Nome explícito para sanear também outros dados pessoais detectados.')
    args=parser.parse_args()
    records=[json.loads(line) for line in args.audit.read_text().splitlines() if line.strip()]
    def scanner(image):
        result=subprocess.run([str(args.vision_binary),'--detect-private-regions',str(image)],capture_output=True,text=True,check=True,timeout=45)
        return json.loads(result.stdout)
    results=[]
    for record in records:
        if record.get('cpf_validaveis_ocorrencias',0) or record.get('arquivo') in args.include:
            name=record['arquivo']
            if Path(name).name!=name or not name.endswith('.pdf'):raise ValueError('Nome de origem inválido.')
            results.append(make_public_copy(args.source/name,args.output/name,record,scanner))
    print(json.dumps({'documentos':len(results),'resultados':results},ensure_ascii=False))


if __name__=='__main__':main()
