import { useMemo, useState } from "react";
import { Copy, QrCode } from "lucide-react";
import { createQrMatrix } from "../utils/format";

export function QRCodePanel({ link, onLinkChange, compact = false, onClose, onOpenQr }) {
  const [copyStatus, setCopyStatus] = useState("");
  const tooLong = new TextEncoder().encode(link).length > 53;
  const matrix = useMemo(() => tooLong ? null : createQrMatrix(link), [link, tooLong]);
  const localHost = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(window.location.hostname);
  const cells = [];
  matrix?.forEach((row, y) => row.forEach((value, x) => {
    if (value) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }));
  const copyLink = async () => {
    try {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard API indisponível.");
        await navigator.clipboard.writeText(link);
      } catch {
        const field = document.createElement("textarea");
        field.value = link;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.left = "-9999px";
        document.body.appendChild(field);
        field.select();
        try {
          if (!document.execCommand("copy")) throw new Error("O navegador recusou a cópia.");
        } finally {
          field.remove();
        }
      }
      setCopyStatus("Link copiado.");
    } catch (error) {
      console.error("Não foi possível copiar o link do QR Code.", error);
      setCopyStatus("Não foi possível copiar. Selecione e copie o endereço.");
    }
  };
  return <div className={`qr-content${compact ? " qr-content-compact" : ""}`}>
    {matrix
      ? <svg className="qr-svg" viewBox="-2 -2 33 33" role="img" aria-label="QR Code para abrir o sistema" shapeRendering="crispEdges"><rect x="-2" y="-2" width="33" height="33" rx="1" fill="white" /><g fill="#173c39">{cells}</g></svg>
      : <p className="qr-error" role="alert">URL longa demais para este QR Code. Use até 53 bytes.</p>}
    <b>Aponte a câmera para acessar</b>
    <label className="qr-url-field"><span>URL de acesso</span><input type="url" value={link} onChange={(event) => onLinkChange(event.target.value)} aria-label="URL codificada no QR Code" /></label>
    {localHost && <small className="qr-local-warning" role="status">Endereço local: outros dispositivos não conseguirão acessá-lo. Configure VITE_QR_CODE_URL com uma URL acessível.</small>}
    <small role="status" aria-live="polite">{copyStatus}</small>
    <div className="modal-actions qr-actions">
      <button className="button button-outline" onClick={copyLink}><Copy size={14} />Copiar link</button>
      {onClose && <button className="button button-primary" onClick={onClose}>Fechar</button>}
      {onOpenQr && <button className="button button-outline" onClick={onOpenQr}><QrCode size={13} />Ampliar</button>}
    </div>
  </div>;
}
