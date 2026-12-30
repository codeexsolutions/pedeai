// Gera o payload Pix "copia e cola" (BR Code) no padrão EMV do Banco Central,
// sem depender de nenhum gateway de pagamento — é só uma string estruturada
// que qualquer banco sabe ler. Referência: manual de padrões para iniciação
// do Pix (BR Code), Bacen/ARQUITETURA Pix.

function tlv(id: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

// Remove acentos e qualquer caractere fora do conjunto aceito pelo BR Code
// (texto simples, sem acentuação), e corta no tamanho máximo do campo.
function sanitize(value: string, maxLength: number): string {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .toUpperCase();
  return normalized.slice(0, maxLength) || "PEDEAI";
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function buildPixPayload({
  key,
  merchantName,
  merchantCity,
  amount,
  txId,
}: {
  key: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txId: string;
}): string {
  const merchantAccountInfo = tlv("00", "br.gov.bcb.pix") + tlv("01", key.trim());

  // txid aceita só letras/números, até 25 caracteres (campo "***" = alfanumérico livre).
  const cleanTxId = (txId.replace(/[^a-zA-Z0-9]/g, "") || "PEDIDO").slice(0, 25);

  const payloadWithoutCrc =
    tlv("00", "01") + // Payload Format Indicator
    tlv("01", "11") + // Point of Initiation Method: 11 = QR estático (chave direta, sem URL dinâmica)
    tlv("26", merchantAccountInfo) + // Merchant Account Information (Pix)
    tlv("52", "0000") + // Merchant Category Code
    tlv("53", "986") + // Currency: BRL
    tlv("54", amount.toFixed(2)) + // Amount
    tlv("58", "BR") + // Country
    tlv("59", sanitize(merchantName, 25)) + // Merchant Name
    tlv("60", sanitize(merchantCity, 15)) + // Merchant City
    tlv("62", tlv("05", cleanTxId)) + // Additional Data Field (txid)
    "6304"; // CRC placeholder (id + length, valor calculado a seguir)

  return payloadWithoutCrc + crc16(payloadWithoutCrc);
}
