using Framework.DAL;
using Framework.DAL.Settings.Implementations;
using Model;
using Model.UTILES;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using static Model.Producto;

namespace DataLayer
{
    public class KardexDAL : DaoBase
    {
        public KardexDAL(IDalSettings settings) : base(settings)
        {
        }
        public KardexDAL() : this(new CotizadorSettings())
        {
        }


        public List<KardexValorizadoMovimiento> getKardexValorizado(
            Guid idUsuario,
            Guid? idSede,
            int anio,
            int mes,
            string sku,
            List<string> skuList)
        {
            var objCommand = GetSqlCommand("ps_kardex_valorizado");

            InputParameterAdd.Guid(objCommand, "idUsuario", idUsuario);

            if (idSede.HasValue && idSede.Value != Guid.Empty)
            {
                InputParameterAdd.Guid(objCommand, "idSede", idSede.Value);
            }

            InputParameterAdd.Int(objCommand, "anio", anio);
            InputParameterAdd.Int(objCommand, "mes", mes);

            if (!string.IsNullOrWhiteSpace(sku))
            {
                InputParameterAdd.Varchar(objCommand, "sku", sku.Trim());
            }

            // Mapear la lista de SKUs al tipo dbo.VarcharCList (columna ID)
            DataTable tvp = new DataTable();
            tvp.Columns.Add(new DataColumn("ID", typeof(string)));

            if (skuList != null)
            {
                foreach (string itemSku in skuList)
                {
                    if (!string.IsNullOrWhiteSpace(itemSku))
                    {
                        DataRow rowObj = tvp.NewRow();
                        rowObj["ID"] = itemSku.Trim();
                        tvp.Rows.Add(rowObj);
                    }
                }
            }

            SqlParameter tvparam = objCommand.Parameters.AddWithValue("@skuList", tvp);
            tvparam.SqlDbType = SqlDbType.Structured;
            tvparam.TypeName = "dbo.VarcharCList";

            DataTable dataTable = Execute(objCommand);
            List<KardexValorizadoMovimiento> lista = new List<KardexValorizadoMovimiento>();

            foreach (DataRow row in dataTable.Rows)
            {
                KardexValorizadoMovimiento obj = new KardexValorizadoMovimiento();

                // Datos del producto
                obj.producto.idProducto = Converter.GetGuid(row, "id_producto");
                obj.producto.sku = Converter.GetString(row, "sku");
                obj.producto.descripcion = Converter.GetString(row, "descripcion");
                obj.producto.unidadConteo = Converter.GetString(row, "unidad_conteo");
                obj.producto.unidad = Converter.GetString(row, "unidad_mp");
                obj.producto.unidad_alternativa = Converter.GetString(row, "unidad_alternativa");
                obj.producto.unidadProveedor = Converter.GetString(row, "unidad_proveedor");
                obj.producto.equivalenciaUnidadEstandarUnidadConteo = Converter.GetInt(row, "equivalencia_unidad_estandar_unidad_conteo");
                obj.producto.equivalenciaUnidadAlternativaUnidadConteo = Converter.GetInt(row, "equivalencia_unidad_alternativa_unidad_conteo");
                obj.producto.equivalenciaUnidadProveedorUnidadConteo = Converter.GetInt(row, "equivalencia_unidad_proveedor_unidad_conteo");

                // Secuencia y cabecera del movimiento
                obj.nroFila = Converter.GetInt(row, "nro_fila");
                obj.esSaldoInicial = row["es_saldo_inicial"] != DBNull.Value && Convert.ToBoolean(row["es_saldo_inicial"]);
                obj.fechaEmision = Converter.GetDateTime(row, "fecha_emision");

                // Comprobante SUNAT (Tabla 10)
                obj.tipoComprobanteSunat = Converter.GetString(row, "tipo_comprobante_sunat");
                obj.serieComprobante = Converter.GetString(row, "serie_comprobante");
                obj.numeroComprobante = Converter.GetString(row, "numero_comprobante");

                // Documento de almacén
                obj.tipoDocumentoAlmacen = Converter.GetString(row, "tipo_documento_almacen");
                obj.serieDocumentoAlmacen = Converter.GetString(row, "serie_documento_almacen");
                obj.numeroDocumentoAlmacen = Converter.GetString(row, "numero_documento_almacen");

                // Clasificación de la operación (Tabla 12 SUNAT)
                obj.tipoMovimiento = Converter.GetString(row, "tipo_movimiento");
                obj.motivoTraslado = Converter.GetString(row, "motivo_traslado");
                obj.tipoOperacionSunat = Converter.GetString(row, "tipo_operacion_sunat");
                obj.descripcionOperacion = Converter.GetString(row, "descripcion_operacion");

                // Entradas
                obj.entradaCantidad = Converter.GetInt(row, "entrada_cantidad");
                obj.entradaCostoUnitario = Converter.GetDecimal(row, "entrada_costo_unitario");
                obj.entradaCostoTotal = Converter.GetDecimal(row, "entrada_costo_total");

                // Salidas
                obj.salidaCantidad = Converter.GetInt(row, "salida_cantidad");
                obj.salidaCostoUnitario = Converter.GetDecimal(row, "salida_costo_unitario");
                obj.salidaCostoTotal = Converter.GetDecimal(row, "salida_costo_total");

                // Saldos
                obj.saldoCantidad = Converter.GetInt(row, "saldo_cantidad");
                obj.saldoCostoUnitario = Converter.GetDecimal(row, "saldo_costo_unitario");
                obj.saldoCostoTotal = Converter.GetDecimal(row, "saldo_costo_total");

                // Precios de venta (informativos)
                obj.precioVentaUnitario = Converter.GetDecimal(row, "precio_venta_unitario");
                obj.precioVentaPromedio = Converter.GetDecimal(row, "precio_venta_promedio");

                lista.Add(obj);
            }

            return lista;
        }

    }
}
 