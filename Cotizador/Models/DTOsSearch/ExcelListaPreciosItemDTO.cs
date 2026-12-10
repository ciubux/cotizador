using Model;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Cotizador.Models.DTOs
{
    public class ExcelListaPreciosItemDTO
    {
        public string sku { get; set; }
        public decimal precio { get; set; }
    }
}