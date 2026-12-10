$(document).ready(function () {
    var filaEnProceso = false;
    var LISTA_PRECIOS_VER_ACTUAL = null;

    if ($("#btnBuscar").length > 0) {
        cargarTabla();
    }

    $(document).on("change", ".cabecera-input", function () {
        var $input = $(this); $.ajax({
            url: "/ListaPrecios/ChangeInputForm",
            type: "POST",
            data: {
                propiedad: $input.data("propiedad"),
                tipo: $input.data("tipo"),
                valor: $input.val()
            },
            success: function (res) {

            }
        });
    });

    $(document).on("change", ".input-precio", function () {
        var $input = $(this);
        var idProd = $input.data("idproducto");
        var valPrecio = parseFloat($input.val()) || 0;

        $input.val(valPrecio.toFixed(2));

        $.ajax({
            url: "/ListaPrecios/ChangeItem",
            type: "POST",
            dataType: "JSON",
            data: {
                idProducto: idProd,
                precio: valPrecio
            },
            success: function (res) {
                if (res.success === 0) {
                    alert("Ocurrió un problema: " + res.message);
                }
            }
        });
    });


    $(document).on("click", ".btnEliminarItem", function () {
        var $btn = $(this);
        var idProd = $btn.data("idproducto");

        $.ajax({
            url: "/ListaPrecios/RemoveItem",
            type: "POST",
            dataType: "JSON",
            data: { idProducto: idProd },
            success: function (res) {
                if (res.success === 1) {
                    $btn.closest(".item-row").remove();
                } else {
                    alert(res.message);
                }
            }
        });
    });


    $("#btnAgregarItem").click(function () {
        if (filaEnProceso) {
            alert("Tiene un item pendiente por seleccionar. Escoja un producto o cancele la selección actual.");
            return;
        }

        filaEnProceso = true;

        var htmlFilaVacia = `
            <div class="row item-row fila-busqueda-activa" style="padding: 10px 0; border-bottom: 1px solid #eee; display: flex; align-items: center;">
                <div class="col-xs-2">
                    <select class="form-control select-busqueda-prod" name="producto">
                        <option value=""></option>
                    </select>
                </div>
                <div class="col-xs-3">-</div>
                <div class="col-xs-1">-</div>
                <div class="col-xs-2">-</div>
                <div class="col-xs-2">-</div>
                <div class="col-xs-1">
                    <input type="text" class="form-control" disabled value="0.00" />
                </div>
                <div class="col-xs-1 text-center">
                    <button class="btn btn-warning btn-sm btnCancelarFila" title="Cancelar Agregado">
                        <i class="glyphicon glyphicon-remove"></i>
                    </button>
                </div>
            </div>`;

        $("#contenedorItems").append(htmlFilaVacia);

        var $select = $(".fila-busqueda-activa").last().find(".select-busqueda-prod");
        cargarChosenProductoEnSelect($select);
    });

    $(document).on("click", ".btnCancelarFila", function () {
        $(this).closest(".fila-busqueda-activa").remove();
        filaEnProceso = false;
    });

    function cargarChosenProductoEnSelect($select) {
        $select.chosen({ placeholder_text_single: "Busque y Seleccione...", no_results_text: "No se encontró" });

        $select.ajaxChosen({
            dataType: "json",
            type: "GET",
            minTermLength: 5,
            afterTypeDelay: 300,
            allow_single_deselect: true,
            cache: false,
            url: "/Producto/Search"
        }, {
            loadingImg: "Content/chosen/images/loading.gif"
        });

        $select.change(function () {
            var idProd = $(this).val();
            if (!idProd) return;

            var $fila = $(this).closest(".fila-busqueda-activa");

            $.ajax({
                url: "/ListaPrecios/AddItem",
                type: "POST",
                dataType: "JSON",
                data: { idProducto: idProd },
                success: function (res) {
                    if (res.success === 1) {
                        var p = res.item.producto;
                        var pLima = parseFloat(p.precioSinIgv || 0).toFixed(2);
                        var pProv = parseFloat(p.precioProvinciaSinIgv || 0).toFixed(2);

                        $fila.removeClass("fila-busqueda-activa").attr("data-idproducto", p.idProducto);

                        var celdasRenderizadas = `
                            <div class="col-xs-2">${p.sku}</div>
                            <div class="col-xs-3">${p.descripcion}</div>
                            <div class="col-xs-1">${p.unidad || "-"}</div>
                            <div class="col-xs-2">${pLima}</div>
                            <div class="col-xs-2">${pProv}</div>
                            <div class="col-xs-1">
                                <input type="text" class="form-control input-precio" 
                                       onkeypress="return (event.charCode >= 48 && event.charCode <= 57) || event.charCode == 46"
                                       data-idproducto="${p.idProducto}" value="0.00" />
                            </div>
                            <div class="col-xs-1 text-center">
                                <button class="btn btn-danger btn-sm btnEliminarItem" data-idproducto="${p.idProducto}" title="Remover Item">
                                    <i class="glyphicon glyphicon-trash"></i>
                                </button>
                            </div>
                        `;

                        $fila.html(celdasRenderizadas);
                        filaEnProceso = false;
                    } else {
                        alert(res.message);
                        $select.val('').trigger("chosen:updated");
                    }
                }
            });
        });
    }

    $("#btnGuardarAvance").click(function () {
        enviarAlertaYGuardar(0);
    });

    $("#btnFinalizarRegistro").click(function () {
        enviarAlertaYGuardar(1);
    });

    function enviarAlertaYGuardar(finalizar) {
        $.ajax({
            url: "/ListaPrecios/Guardar",
            type: "POST",
            dataType: "JSON",
            data: { finalizar: finalizar },
            success: function (res) {
                if (res.success === 1) {
                    if (finalizar === 1) {
                        alert("Registro finalizado correctamente.");
                        window.location.href = "/ListaPrecios/List";
                    } else {
                        alert("Avance guardado correctamente.");
                    }
                } else {
                    alert("Ocurrió un error: " + res.message);
                }
            }
        });
    }

    $("#btnCancelarRegistroListaPrecios").click(function () {
        $.confirm({
            title: '',
            content: '¿Esta seguro que desea cancelar el registro? No se guardaran los cambios.',
            type: 'orange',
            buttons: {
                SI: {
                    text: 'SI',
                    btnClass: 'btn-danger',
                    action: function () {
                        window.location = '/ListaPrecios/CancelarRegistro';
                    }
                },
                NO: {
                    text: 'NO',
                    btnClass: 'btn-success',
                    action: function () {
                        
                    }
                }
            }
        });
    })


    $("#btnBuscar").click(function () {
        cargarTabla();
    });

    function cargarTabla() {
        $.ajax({
            url: "/ListaPrecios/SearchList",
            type: "POST",
            dataType: "JSON",
            success: function (list) {
                $("#tableListas > tbody").empty();

                $("#tableListas").footable({
                    "paging": { "enabled": true }
                });

                var rows = "";
                for (var i = 0; i < list.length; i++) {
                    var p = list[i];
                    rows += '<tr>' +
                        '<td>' + (p.nombre || "-") + '</td>' +
                        '<td>' + (p.comentarios || "-") + '</td>' +
                        '<td>' +
                        '<button type="button" class="btn btn-info btn-sm btnVer" style="margin-right: 5px;" data-id="' + p.idListaPrecios + '">Ver</button>' +
                        '<button type="button" class="btn btn-danger btn-sm btnEliminar" data-id="' + p.idListaPrecios + '">Eliminar</button>' +
                        '</td>' +
                        '</tr>';
                }

                $("#tableListas tbody").html(rows);
            },
            error: function () {
                $.alert('Ocurrió un error al cargar las listas de precios.');
            }
        });
    }

    $(document).on("click", ".btnVer", function () {
        var idListaPrecios = $(this).data("id");

        $.ajax({
            url: "/ListaPrecios/Show",
            type: "POST",
            data: { idListaPrecios: idListaPrecios },
            dataType: "JSON",
            success: function (res) {
                if (res.success === 1) {
                    var obj = res.obj;
                    LISTA_PRECIOS_VER_ACTUAL = res.obj;

                    $("#lblVerNombre").text(obj.nombre || "-");
                    $("#lblVerComentarios").text(obj.comentarios || "-");

                    $("#tableVerItems > tbody").empty();
                    $("#tableVerItems").footable({
                        "paging": { "enabled": true }
                    });

                    var rowsItems = "";
                    if (obj.items && obj.items.length > 0) {
                        for (var i = 0; i < obj.items.length; i++) {
                            var item = obj.items[i];
                            if (item.Estado === 0) continue;

                            var sku = item.producto ? item.producto.sku : "-";
                            var descripcion = item.producto ? item.producto.descripcion : "-";

                            rowsItems += '<tr>' +
                                '<td>' + sku + '</td>' +
                                '<td>' + descripcion + '</td>' +
                                '<td>' + (item.unidad || "-") + '</td>' +
                                '<td>' + parseFloat(item.precio).toFixed(2) + '</td>' +
                                '</tr>';
                        }
                    }

                    $("#tableVerItems tbody").html(rowsItems);
                    $("#modalVerLista").modal("show");

                } else {
                    $.alert("Error al obtener el detalle: " + res.message);
                }
            }
        });
    });

    $(document).on("click", ".btnEliminar", function () {
        var idListaPrecios = $(this).data("id");

        $.confirm({
            title: 'Confirmación',
            content: '¿Está seguro que desea eliminar esta lista de precios?',
            type: 'red',
            buttons: {
                confirm: {
                    text: 'Eliminar',
                    btnClass: 'btn-red',
                    action: function () {
                        $.ajax({
                            url: "/ListaPrecios/Eliminar",
                            type: "POST",
                            dataType: "JSON",
                            data: { idListaPrecios: idListaPrecios },
                            success: function (res) {
                                if (res.success === 1) {
                                    location.reload();
                                } else {
                                    $.alert("Error: " + res.message);
                                }
                            }
                        });
                    }
                },
                cancel: {
                    text: 'Cancelar'
                }
            }
        });
    });

    $("#btnModalEditar").click(function () {
        $.ajax({
            url: "/ListaPrecios/ConsultarSiExisteEdicionActiva",
            type: "POST",
            dataType: "JSON",
            success: function (res) {
                var boolExiste = (typeof res === 'string') ? JSON.parse(res).existe : res.existe;

                if (boolExiste === "true") {
                    $.alert({
                        title: 'Alerta',
                        content: 'Ya se encuentra realizando un registro o edición. Debe cancelarlo antes de editar otra lista.'
                    });
                } else {
                    $.ajax({
                        url: "/ListaPrecios/IniciarEdicion",
                        type: "POST",
                        success: function () {
                            window.location.href = "/ListaPrecios/Editar";
                        }
                    });
                }
            }
        });
    });

    $("#btnModalExportar").click(async function () {
        if (!LISTA_PRECIOS_VER_ACTUAL) {
            $.alert({
                title: "VALIDAR",
                type: "orange",
                content: "No hay datos cargados para exportar."
            });
            return;
        }

        var obj = LISTA_PRECIOS_VER_ACTUAL;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Lista_Precios");

        const estiloCabecera = {
            fill: {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: EXCEL_COLOR_AZUL }             },
            font: {
                color: { argb: "FFFFFFFF" },
                bold: true
            },
            alignment: {
                vertical: "middle",
                horizontal: "left"
            }
        };

        const cellA1 = worksheet.getCell("A1");
        cellA1.value = "Nombre:";
        cellA1.fill = estiloCabecera.fill;
        cellA1.font = estiloCabecera.font;
        cellA1.alignment = estiloCabecera.alignment;

        worksheet.getCell("A2").value = obj.nombre || "";

        const cellC1 = worksheet.getCell("C1");
        cellC1.value = "Comentarios:";
        cellC1.fill = estiloCabecera.fill;
        cellC1.font = estiloCabecera.font;
        cellC1.alignment = estiloCabecera.alignment;

        worksheet.getCell("C2").value = obj.comentarios || "";

        const cabecerasItems = ["SKU", "Nombre", "Unidad", "Precio"];
        const rowCabecera = worksheet.getRow(4);

        cabecerasItems.forEach((texto, index) => {
            const cell = rowCabecera.getCell(index + 1);
            cell.value = texto;
            cell.fill = estiloCabecera.fill;
            cell.font = estiloCabecera.font;
            cell.alignment = { vertical: "middle", horizontal: index === 3 ? "right" : "left" };
        });
        rowCabecera.commit();

        let filaActual = 5;
        if (obj.items && obj.items.length > 0) {
            for (let i = 0; i < obj.items.length; i++) {
                const item = obj.items[i];
                if (item.Estado === 0) continue;

                const sku = item.producto && item.producto.sku ? item.producto.sku : "";
                const descripcion = item.producto && item.producto.descripcion ? item.producto.descripcion : "";
                const unidad = item.unidad || "";
                const precio = Number(parseFloat(item.precio || 0).toFixed(2));

                const row = worksheet.getRow(filaActual);
                row.getCell(1).value = sku;
                row.getCell(2).value = descripcion;
                row.getCell(3).value = unidad;

                const cellPrecio = row.getCell(4);
                cellPrecio.value = precio;
                cellPrecio.numFmt = "0.00";

                row.commit();
                filaActual++;
            }
        }

        worksheet.getColumn(1).width = 18; // SKU 
        worksheet.getColumn(2).width = 55; // Nombre producto
        worksheet.getColumn(3).width = 25; // Unidad 
        worksheet.getColumn(4).width = 15; // Precio

        const nombreLimpio = (obj.nombre || "ListaPrecios").replace(/[^a-zA-Z0-9_-]/g, "_");
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "ListaPrecios_" + nombreLimpio + ".xlsx";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    });


    function extraerValorCeldaExcel(valor) {
        if (valor === null || valor === undefined) return "";
        if (typeof valor === "object") {
            if (valor.richText && Array.isArray(valor.richText)) {
                return valor.richText.map(function (t) { return t.text; }).join("");
            }
            if (valor.result !== undefined && valor.result !== null) {
                return valor.result;
            }
            if (valor.text !== undefined && valor.text !== null) {
                return valor.text;
            }
        }
        return valor;
    }

    function renderizarItemsDesdeLista(items) {
        $("#contenedorItems").empty();
        filaEnProceso = false;

        if (!items || items.length === 0) return;

        var html = "";
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            if (item.Estado === 0) continue;

            var p = item.producto || {};
            var pLima = parseFloat(p.precioSinIgv || 0).toFixed(2);
            var pProv = parseFloat(p.precioProvinciaSinIgv || 0).toFixed(2);
            var precioItem = parseFloat(item.precio || 0).toFixed(2);
            var unidadTexto = item.unidad || p.unidad || "-";

            html += `
                <div class="row item-row" style="padding: 10px 0; border-bottom: 1px solid #eee; display: flex; align-items: center;" data-idproducto="${p.idProducto}">
                    <div class="col-xs-2">${p.sku || ""}</div>
                    <div class="col-xs-3">${p.descripcion || ""}</div>
                    <div class="col-xs-1">${unidadTexto}</div>
                    <div class="col-xs-2">${pLima}</div>
                    <div class="col-xs-2">${pProv}</div>
                    <div class="col-xs-1">
                        <input type="text" class="form-control input-precio"
                               onkeypress="return (event.charCode >= 48 && event.charCode <= 57) || event.charCode == 46"
                               data-idproducto="${p.idProducto}"
                               value="${precioItem}" />
                    </div>
                    <div class="col-xs-1 text-center">
                        <button class="btn btn-danger btn-sm btnEliminarItem" data-idproducto="${p.idProducto}" title="Remover Item">
                            <i class="glyphicon glyphicon-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }

        $("#contenedorItems").html(html);
    }

    $("#btnAbrirModalCargarExcel").click(function () {
        $("#modalListaPreciosExcelFile").val("");
        $("#modalCargarExcelListaPrecios").modal("show");
    });

    $("#btnModalCargarExcelAceptar").click(async function () {
        const fileInput = document.getElementById("modalListaPreciosExcelFile");

        if (!fileInput || fileInput.files.length === 0) {
            $.alert({
                title: "VALIDAR",
                type: "orange",
                content: "Por favor, seleccione un archivo Excel."
            });
            return;
        }

        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = async function (e) {
            const buffer = e.target.result;
            const workbook = new ExcelJS.Workbook();

            try {
                await workbook.xlsx.load(buffer);
                const worksheet = workbook.getWorksheet(1);

                if (!worksheet) {
                    $.alert({ title: "ERROR", type: "red", content: "El archivo Excel no contiene hojas válidas." });
                    return;
                }

                const rawNombre = extraerValorCeldaExcel(worksheet.getCell("A2").value);
                const rawComentarios = extraerValorCeldaExcel(worksheet.getCell("C2").value);

                const nombreExcel = rawNombre !== null && rawNombre !== undefined ? rawNombre.toString().trim() : "";
                const comentariosExcel = rawComentarios !== null && rawComentarios !== undefined ? rawComentarios.toString().trim() : "";


                const itemsExcel = [];
                const totalFilas = worksheet.rowCount;

                for (let rowNumber = 5; rowNumber <= totalFilas; rowNumber++) {
                    const row = worksheet.getRow(rowNumber);
                    const rawSku = extraerValorCeldaExcel(row.getCell(1).value);
                    const sku = rawSku !== null && rawSku !== undefined ? rawSku.toString().trim() : "";

                    if (sku === "") {
                        break;
                    }

                    const rawPrecio = extraerValorCeldaExcel(row.getCell(4).value);
                    let precio = 0;

                    if (rawPrecio !== "" && rawPrecio !== null && rawPrecio !== undefined) {
                        const parsed = parseFloat(rawPrecio.toString().replace(",", "."));
                        precio = isNaN(parsed) ? 0 : Number(parsed.toFixed(2));
                    }

                    itemsExcel.push({
                        sku: sku,
                        precio: precio
                    });
                }

                var $btn = $("#btnModalCargarExcelAceptar");
                $btn.prop("disabled", true).text("Procesando...");

                $.ajax({
                    url: "/ListaPrecios/CargarExcel",
                    type: "POST",
                    contentType: "application/json; charset=utf-8",
                    dataType: "JSON",
                    data: JSON.stringify({
                        nombre: nombreExcel,
                        comentarios: comentariosExcel,
                        items: itemsExcel
                    }),
                    success: function (res) {
                        $btn.prop("disabled", false).text("Procesar Excel");

                        if (res.success === 1) {
                            if (nombreExcel !== "") {
                                $(".cabecera-input[data-propiedad='nombre']").val(res.nombre);
                            }
                            if (comentariosExcel !== "") {
                                $(".cabecera-input[data-propiedad='comentarios']").val(res.comentarios);
                            }

                            renderizarItemsDesdeLista(res.items);

                            $("#modalCargarExcelListaPrecios").modal("hide");

                            var mensaje = "Excel procesado correctamente.<br/>" +
                                "<b>Agregados:</b> " + res.agregados + "<br/>" +
                                "<b>Actualizados:</b> " + res.actualizados;

                            if (res.skusNoEncontrados && res.skusNoEncontrados.length > 0) {
                                mensaje += "<br/><br/><b>SKUs no encontrados (" + res.skusNoEncontrados.length + "):</b><br/>" +
                                    res.skusNoEncontrados.join(", ");
                            }

                            $.alert({
                                title: res.skusNoEncontrados && res.skusNoEncontrados.length > 0 ? "CARGA CON OBSERVACIONES" : "ÉXITO",
                                type: res.skusNoEncontrados && res.skusNoEncontrados.length > 0 ? "orange" : "green",
                                content: mensaje
                            });
                        } else {
                            $.alert({
                                title: "ERROR",
                                type: "red",
                                content: res.message || "No se pudo procesar el archivo."
                            });
                        }
                    },
                    error: function () {
                        $btn.prop("disabled", false).text("Procesar Excel");
                        $.alert({
                            title: "ERROR",
                            type: "red",
                            content: "Ocurrió un error al enviar los datos del Excel al servidor."
                        });
                    }
                });
            } catch (error) {
                $.alert({
                    title: "ERROR",
                    type: "red",
                    content: "Ocurrió un error al leer el archivo Excel."
                });
            }
        };

        reader.readAsArrayBuffer(file);
    });
});