export function generarXMLSimulado({ pago, productos, datosFiscales }) {
  const { rfc, razonSocial, cp, uso } = datosFiscales;

  const fecha = new Date().toISOString();
  const total = productos.reduce(
    (acc, p) => acc + p.cantidad * p.precio_unitario,
    0
  ).toFixed(2);

  const subtotal = (total / 1.16).toFixed(2);
  const iva = (total - subtotal).toFixed(2);

  const conceptosXML = productos
    .map(
      (p) => `
      <cfdi:Concepto
        ClaveProdServ="01010101"
        Cantidad="${p.cantidad}"
        ClaveUnidad="H87"
        Unidad="Pieza"
        Descripcion="${p.nombre}"
        ValorUnitario="${p.precio_unitario}"
        Importe="${(p.cantidad * p.precio_unitario).toFixed(2)}"
        ObjetoImp="02">

        <cfdi:Impuestos>
          <cfdi:Traslados>
            <cfdi:Traslado
              Base="${(p.cantidad * p.precio_unitario).toFixed(2)}"
              Impuesto="002"
              TipoFactor="Tasa"
              TasaOCuota="0.160000"
              Importe="${(p.cantidad * p.precio_unitario * 0.16).toFixed(2)}"
            />
          </cfdi:Traslados>
        </cfdi:Impuestos>
      </cfdi:Concepto>
    `
    )
    .join("");

  return `
<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante
  Version="4.0"
  Fecha="${fecha}"
  Serie="A"
  Folio="${Math.floor(Math.random() * 999999)}"
  SubTotal="${subtotal}"
  Moneda="MXN"
  Total="${total}"
  TipoDeComprobante="I"
  Exportacion="01"
  MetodoPago="PUE"
  FormaPago="03"
  LugarExpedicion="${cp}"

  xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"
  xsi:schemaLocation="
    http://www.sat.gob.mx/cfd/4
    http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd
    http://www.sat.gob.mx/TimbreFiscalDigital
    http://www.sat.gob.mx/sitio_internet/cfd/timbrefiscaldigital/TimbreFiscalDigitalv40.xsd">

  <cfdi:Emisor
    Rfc="XAXX010101000"
    Nombre="EMISOR DEMO SA DE CV"
    RegimenFiscal="601"
  />

  <cfdi:Receptor
    Rfc="${rfc}"
    Nombre="${razonSocial}"
    DomicilioFiscalReceptor="${cp}"
    RegimenFiscalReceptor="612"
    UsoCFDI="${uso}"
  />

  <cfdi:Conceptos>
    ${conceptosXML}
  </cfdi:Conceptos>

  <cfdi:Impuestos TotalImpuestosTrasladados="${iva}">
    <cfdi:Traslados>
      <cfdi:Traslado
        Base="${subtotal}"
        Impuesto="002"
        TipoFactor="Tasa"
        TasaOCuota="0.160000"
        Importe="${iva}" />
    </cfdi:Traslados>
  </cfdi:Impuestos>

  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital
      Version="1.1"
      UUID="${cryptoRandomUUID()}"
      FechaTimbrado="${fecha}"
      RfcProvCertif="TEST123456789"
      SelloCFD="SIMULADO"
      SelloSAT="SIMULADO" />
  </cfdi:Complemento>

</cfdi:Comprobante>
  `.trim();
}

function cryptoRandomUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
