using DataLayer;
using Model;
using Model.UTILES;
using System;
using System.Collections.Generic;

namespace BusinessLayer
{
    public class KardexBL
    {
        public List<KardexValorizadoMovimiento> getKardexValorizado(
            Guid idUsuario,
            Guid? idSede,
            int anio,
            int mes,
            string sku = null,
            List<string> skuList = null)
        {
            using (KardexDAL dal = new KardexDAL())
            {
                return dal.getKardexValorizado(idUsuario, idSede, anio, mes, sku, skuList);
            }
        }
    }
}