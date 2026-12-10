using System;


namespace Model.UTILES
{
    public class KardexValorizadoMovimiento
    {
        public Producto producto { get; set; }

        public int nroFila { get; set; }
        public bool esSaldoInicial { get; set; }
        public DateTime fechaEmision { get; set; }

        public string tipoComprobanteSunat { get; set; }
        public string serieComprobante { get; set; }
        public string numeroComprobante { get; set; }

        public string tipoDocumentoAlmacen { get; set; }
        public string serieDocumentoAlmacen { get; set; }
        public string numeroDocumentoAlmacen { get; set; }

        public string tipoMovimiento { get; set; }
        public string motivoTraslado { get; set; }
        public string tipoOperacionSunat { get; set; }
        public string descripcionOperacion { get; set; }

        public int entradaCantidad { get; set; }
        public decimal entradaCostoUnitario { get; set; }
        public decimal entradaCostoTotal { get; set; }

        public int salidaCantidad { get; set; }
        public decimal salidaCostoUnitario { get; set; }
        public decimal salidaCostoTotal { get; set; }

        public int saldoCantidad { get; set; }
        public decimal saldoCostoUnitario { get; set; }
        public decimal saldoCostoTotal { get; set; }

        public decimal precioVentaUnitario { get; set; }
        public decimal precioVentaPromedio { get; set; }

        public KardexValorizadoMovimiento()
        {
            this.producto = new Producto();
        }
    }
}
