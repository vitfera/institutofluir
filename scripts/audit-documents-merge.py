#!/usr/bin/env python3
"""Combine sanitized native/OCR diagnostics, never document text/identifiers."""
import argparse
import copy
import json
from pathlib import Path


def read(path):
    return {row['arquivo']:row for row in (json.loads(line) for line in path.read_text().splitlines() if line.strip())}


def merge_regions(regions):
    result=[]
    for candidate in regions:
        item=copy.deepcopy(candidate)
        for old in result:
            if item['pagina']!=old['pagina']:continue
            intersection=max(0,min(item['x']+item['width'],old['x']+old['width'])-max(item['x'],old['x']))*max(0,min(item['y']+item['height'],old['y']+old['height'])-max(item['y'],old['y']))
            if intersection/min(item['width']*item['height'],old['width']*old['height'])>.45:
                xmax=max(item['x']+item['width'],old['x']+old['width']);ymax=max(item['y']+item['height'],old['y']+old['height'])
                old['x']=min(item['x'],old['x']);old['y']=min(item['y'],old['y']);old['width']=xmax-old['x'];old['height']=ymax-old['y']
                break
        else:result.append(item)
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--native',type=Path,required=True)
    parser.add_argument('--ocr',type=Path,required=True)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--derivative-recheck',type=Path)
    parser.add_argument('--derivation-map',type=Path)
    args=parser.parse_args()
    native,ocr=read(args.native),read(args.ocr)
    if native.keys()!=ocr.keys():raise ValueError('As duas leituras devem cobrir o mesmo acervo.')
    residual=read(args.derivative_recheck) if args.derivative_recheck else {}
    derivations={row['arquivo']:row for row in json.loads(args.derivation_map.read_text())['resultados']} if args.derivation_map else {}
    if residual and not derivations:raise ValueError('A reconferência requer o mapa de derivação por hash.')
    output=[]
    for name,original in native.items():
        observed=ocr[name]
        if original['sha256']!=observed['sha256'] or observed['paginas_ocr']!=original['paginas'] or observed['falhas_ocr']:
            raise ValueError('Hash ou cobertura OCR divergente.')
        row=copy.deepcopy(original)
        regions=[*original['posicoes_cpf'],*observed['posicoes_cpf']]
        if name in residual:
            check=residual[name];mapping=derivations[name]
            if mapping['sha256_original']!=original['sha256'] or mapping['sha256_consulta']!=check['sha256'] or check['falhas_ocr']:
                raise ValueError('Reconferência não corresponde à derivação.')
            for box in check['posicoes_cpf']:
                extra=copy.deepcopy(box)
                # This script's consultation copy adds a 38pt bottom margin.
                extra['y']-=38;extra['origem']='ocr-reconferencia-convertida'
                regions.append(extra)
        row['posicoes_cpf']=merge_regions(regions)
        row['cpf_validaveis_ocorrencias']=len(row['posicoes_cpf'])
        row['observacoes_texto_nativo']=original['cpf_validaveis_ocorrencias']
        row['observacoes_ocr']=observed['cpf_validaveis_ocorrencias']
        row['posicoes_outros_dados_pessoais']=observed['posicoes_outros_dados_pessoais']
        row['alertas']=sorted(set(original['alertas']+observed['alertas']))
        row['paginas_ocr_integral']=observed['paginas_ocr']
        row['falhas_ocr']=observed['falhas_ocr']
        row['cobertura']='texto-nativo-mais-ocr-integral-e-reconferencia-quando-presente'
        output.append(row)
    args.output.write_text('\n'.join(json.dumps(row,ensure_ascii=False) for row in output)+'\n')
    print(f'Diagnóstico combinado: {len(output)} PDFs; somente posições e contagens.')


if __name__=='__main__':main()
