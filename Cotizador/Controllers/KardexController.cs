using BusinessLayer;
using Cotizador.Models;
using Model;
using Model.UTILES;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Web;
using System.Web.Mvc;
using Cotizador.ExcelExport;
using NPOI.HSSF.UserModel;
using NPOI.SS.UserModel;

namespace Cotizador.Controllers
{
    public class KardexController : ParentController
    {
        [HttpGet]
        public ActionResult Valorizado()
        {
            if (this.Logueado == null || !this.Logueado.visualizaKardexValorizado)
            {
                return RedirectToAction("Login", "Account");
            }

            this.Session[Constantes.VAR_SESSION_PAGINA] = Constantes.paginas.VerKardexValorizado;

            ViewBag.pagina = Constantes.paginas.VerKardexValorizado;
            ViewBag.anio = DateTime.Now.Year;
            ViewBag.mes = DateTime.Now.Month;
            ViewBag.idSede = Guid.Empty;

            return View();
        }

        [HttpPost]
        public String SearchValorizado(Guid? idSede, int anio, int mes, string sku, List<string> skuList)
        {
            try
            {
                if (this.Logueado == null || !this.Logueado.visualizaKardexValorizado)
                {
                    return JsonConvert.SerializeObject(new
                    {
                        success = 0,
                        message = "Sesión expirada. Por favor, vuelva a iniciar sesión."
                    });
                }

                if (anio > DateTime.Now.Year + 1)
                {
                    return JsonConvert.SerializeObject(new
                    {
                        success = 0,
                        message = "El año ingresado no es válido."
                    });
                }

                if (mes < 0 || mes > 12)
                {
                    return JsonConvert.SerializeObject(new
                    {
                        success = 0,
                        message = "El mes seleccionado no es válido (0 para anual o 1 a 12)."
                    });
                }

                Guid? sedeFiltro = (idSede.HasValue && idSede.Value != Guid.Empty) ? idSede : null;

                string skuFiltro = string.IsNullOrWhiteSpace(sku) ? null : sku.Trim();

                List<string> skusLimpios = null;
                if (string.IsNullOrEmpty(skuFiltro) && skuList != null && skuList.Count > 0)
                {
                    skusLimpios = skuList
                        .Where(s => !string.IsNullOrWhiteSpace(s))
                        .Select(s => s.Trim())
                        .Distinct(StringComparer.OrdinalIgnoreCase)
                        .ToList();
                }

                KardexBL bl = new KardexBL();
                List<KardexValorizadoMovimiento> lista = bl.getKardexValorizado(
                    this.Logueado.idUsuario,
                    sedeFiltro,
                    anio,
                    mes,
                    skuFiltro,
                    skusLimpios
                );

                return JsonConvert.SerializeObject(new
                {
                    success = 1,
                    data = lista
                });
            }
            catch (Exception ex)
            {
                return JsonConvert.SerializeObject(new
                {
                    success = 0,
                    message = ex.Message
                });
            }
        }
    }
}