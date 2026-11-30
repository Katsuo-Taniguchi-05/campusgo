# CampusGo

**Pide antes. Recoge a tiempo.** MVP académico de Planeamiento Estratégico para la Universidad de Lima. Permite recorrer un pedido anticipado desde el menú hasta la entrega en el mostrador.

## Ejecutar en local

Requiere Node.js 20.19+ de la rama 20, o Node.js 22.12 o posterior, y npm. Desde esta carpeta, ejecuta los siguientes comandos.

```bash
npm ci
npm run dev
```

Abre la dirección que imprime Vite, normalmente [http://localhost:5173/](http://localhost:5173/). En PowerShell puedes usar `npm.cmd` si el sistema bloquea `npm.ps1`.

## Recorrido para la exposición

1. En **Explorar menú**, elige **Cafetería O**. Agrega un **Sándwich de pollo** y un **Jugo de maracuyá** para un total de **S/ 12.00**. En móvil, abre **Ver mi pedido**.
2. Pulsa **Continuar pedido**, selecciona una franja con cupos, elige **Yape** o **Plin** y confirma. En **Mis pedidos** aparece el estado **Recibido** junto con el código de recojo.
3. En **Vista cafetería**, elige el mismo local. Pulsa **Iniciar preparación** y luego **Marcar como listo**. Puedes alternar entre ambas vistas o abrirlas en dos pestañas del mismo perfil del navegador, usando la misma dirección y el mismo puerto.
4. Regresa a la vista del estudiante y abre la campana o **Mis pedidos** para ver que el pedido está listo. Muestra el código de recojo.
5. En el panel de cafetería, pulsa **Registrar entrega**, introduce el código y confirma. El estado **Entregado** aparecerá en ambas vistas.
6. Para demostrar la operación del local, usa **Disponibilidad** para cambiar unidades o pausar un producto y **Cupos de recojo** para limitar una franja. Antes de otra exposición, **Reiniciar demo** restaura los datos iniciales después de pedir confirmación.

## Datos de demostración

- Los menús, precios y existencias de los edificios O y F2 son ilustrativos. Cada pedido consume una unidad del cupo de su franja y descuenta las cantidades pedidas del stock.
- Las franjas de 15 minutos representan una jornada académica simulada y pueden elegirse a cualquier hora del día para ensayar la demo. Los cupos se registran por cafetería y día de Lima.
- Yape y Plin se simulan dentro de la aplicación. La confirmación registra el método elegido y crea el pedido sin cobros ni datos bancarios. El aviso de pedido listo aparece dentro de CampusGo.
- Los carritos, pedidos, inventario, cupos y avisos se guardan en `localStorage`. Para presentar en dos pestañas, mantén el mismo navegador, perfil y origen. Las vistas se cambian sin iniciar sesión, como parte de la demostración.
- La interfaz usa React, Vite y Tailwind CSS. Las fotografías y la tipografía se sirven desde el proyecto.

## Fotografías

Las imágenes de `public/food/` se crearon con ImageGen. Las indicaciones de generación pidieron estas dos composiciones.

- Portada `hero.webp` · Fotografía editorial de una cafetería universitaria peruana con un sándwich de pollo a la plancha, papas fritas y maracuyá helado en envases para llevar, sobre fondo naranja con luz de día y sin texto.
- Menú `bowl.webp`, `sandwich.webp`, `maracuya.webp`, `latte.webp`, `empanadas.webp` y `cookie.webp` · Serie fotográfica de seis productos sobre fondos cálidos o pastel, con luz lateral y sin marcas. Se pidió un bowl de pollo a la brasa, un sándwich de pollo, un jugo de maracuyá, un latte helado, empanadas y una galleta con trozos de chocolate.

## Comprobaciones

```bash
npm test
npm run build
npm run preview
```

`npm test` comprueba totales, separación de cafeterías, stock, cupos, validaciones de confirmación, estados, avisos y código de recojo. `npm run preview` sirve la compilación de `dist` después del build.
