const provider = 'https://vlibras.gov.br/app/';
type ProviderWindow = Window & { VLibrasWidget?: {initBtn?: HTMLButtonElement} };
let loading: Promise<HTMLButtonElement> | undefined;

function waitFor<T>(read: () => T | undefined, start: () => void): Promise<T> {
  return new Promise((resolve,reject) => {
    let settled=false;
    let shadow: ShadowRoot | null | undefined;
    const finish=(value?: T,error?: Error) => {
      if(settled) return;
      settled=true;clearTimeout(timer);observer.disconnect();
      document.removeEventListener('error',failed,true);
      error ? reject(error) : resolve(value!);
    };
    const check=() => {
      const root=document.getElementById('vlibras-app-root');
      if(root?.shadowRoot && root.shadowRoot !== shadow) {
        shadow=root.shadowRoot;
        observer.observe(shadow,{childList:true,subtree:true,attributes:true});
      }
      const value=read();
      if(value) finish(value);
    };
    const failed=(event: Event) => {
      if(event.target instanceof HTMLScriptElement && event.target.src.startsWith(provider))
        finish(undefined,new Error('VLibras indisponível'));
    };
    const observer=new MutationObserver(check);
    const timer=window.setTimeout(()=>finish(undefined,new Error('Tempo de carregamento do VLibras excedido')),15_000);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-active','hidden','style','class']});
    document.addEventListener('error',failed,true);
    start();check();
  });
}

async function loadProvider(): Promise<HTMLButtonElement> {
  const button=()=> (window as ProviderWindow).VLibrasWidget?.initBtn;
  if(button()?.isConnected) return button()!;
  if(loading) return loading;
  const script=document.createElement('script');
  script.src=provider+'vlibras-plugin.js';script.async=true;
  loading=waitFor(button,()=>document.body.append(script)).catch(error=>{
    script.remove();loading=undefined;throw error;
  });
  return loading;
}

export async function openVlibras(): Promise<HTMLElement> {
  const native=await loadProvider();
  // Use the public initBtn documented by VLibras. Our persistent launcher also
  // works before the provider loads, so the provider's duplicate icon is hidden.
  if(native.parentElement) native.parentElement.style.display='none';
  return waitFor(()=>{
    const root=document.getElementById('vlibras-app-root');
    const close=root?.shadowRoot?.querySelector<HTMLButtonElement>('button[aria-label="Fechar"]');
    return close?.getClientRects().length ? root! : undefined;
  },()=>native.click());
}

export function manageVlibrasFocus(root: HTMLElement, launcher: HTMLButtonElement): void {
  if(root.dataset.fluirFocusManaged) return;
  root.dataset.fluirFocusManaged='true';
  root.addEventListener('click',event=>{
    if(event.composedPath().some(node=>node instanceof HTMLButtonElement && node.getAttribute('aria-label')==='Fechar'))
      queueMicrotask(()=>launcher.focus());
  });
  root.addEventListener('keydown',event=>{
    if(event.defaultPrevented || event.key !== 'Escape') return;
    const close=root.shadowRoot?.querySelector<HTMLButtonElement>('button[aria-label="Fechar"]');
    if(close?.getClientRects().length) {event.preventDefault();event.stopPropagation();close.click();}
  });
}
