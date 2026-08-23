# Mis Finanzas

## Product Principles

**Versión:** 1.0
**Estado:** Aprobado
**Última actualización:** 09 de julio de 2026

---

# Propósito

Este documento define los principios que guiarán todas las decisiones de diseño, arquitectura y desarrollo del proyecto **Mis Finanzas**.

Los principios aquí descritos representan la identidad del producto y deberán utilizarse como criterio para evaluar cualquier nueva funcionalidad.

Cuando exista una duda durante el desarrollo, este documento tendrá prioridad sobre preferencias técnicas o decisiones de implementación.

---

# Nuestro principio rector

> **La claridad financiera genera mejores decisiones.**

Todo el producto gira alrededor de esta idea.

La misión del sistema no es registrar movimientos financieros, sino ayudar al usuario a comprender su situación económica para tomar mejores decisiones.

---

# Principios del Producto

## 1. La claridad siempre gana

Cuando exista un conflicto entre mostrar más información o mostrar información más clara, siempre deberá priorizarse la claridad.

El usuario debe comprender su situación financiera en menos de un minuto.

---

## 2. Cada pantalla responde una pregunta

Cada pantalla debe tener un propósito único y responder una pregunta concreta.

Ejemplos:

- Dashboard → ¿Cómo estoy este mes?
- Cuentas → ¿Dónde está mi dinero?
- Patrimonio → ¿Cuánto valgo realmente?
- Metas → ¿Qué tan cerca estoy de cumplirlas?

Si una pantalla intenta responder demasiadas preguntas, deberá dividirse.

---

## 3. Registrar información nunca será el objetivo

Registrar movimientos financieros es únicamente el medio.

El verdadero objetivo del producto es ayudar al usuario a comprender y mejorar sus finanzas.

---

## 4. El patrimonio es más importante que el saldo

El éxito financiero no se mide únicamente por el dinero disponible en una cuenta bancaria.

El sistema siempre buscará mostrar la fotografía financiera completa considerando activos, pasivos y patrimonio.

---

## 5. Todo debe poder explicarse

Todo indicador mostrado por el sistema deberá tener una explicación clara.

El usuario nunca deberá preguntarse:

> ¿Por qué aparece este número?

Cada métrica deberá poder justificarse y mostrar cómo fue calculada.

---

## 6. Menos captura, más automatización

Cada dato solicitado al usuario debe aportar valor.

Siempre que sea posible, el sistema deberá automatizar la captura mediante importaciones, OCR, integraciones o inteligencia artificial.

---

## 7. El sistema enseña

El producto no solamente informa.

También educa.

Ejemplo:

Incorrecto:

> Gastaste más este mes.

Correcto:

> Gastaste un 18% más que tu promedio de los últimos seis meses, principalmente en restaurantes.

---

## 8. Nunca perder información

Las operaciones financieras forman parte de la historia del usuario.

Los movimientos nunca deberán eliminarse.

Las correcciones deberán realizarse mediante nuevas operaciones o mecanismos de reversa, preservando la trazabilidad.

---

## 9. El dominio financiero tiene prioridad

La interfaz nunca deberá simplificar una operación sacrificando la consistencia del modelo financiero.

Las reglas del dominio son la fuente de verdad del sistema.

---

## 10. La inteligencia artificial complementa

La IA propone.

El usuario decide.

Las recomendaciones deberán ser explicables y estar basadas en información verificable.

---

## 11. Primero utilidad, después estética

Una interfaz atractiva nunca deberá sacrificar funcionalidad, claridad o velocidad para obtener un mejor diseño visual.

---

## 12. Diseñar para el futuro

Toda decisión importante deberá responder la siguiente pregunta:

> ¿Esta solución seguirá siendo correcta dentro de cinco años?

Si la respuesta es no, deberá replantearse.

---

## 13. Honestidad financiera

El sistema nunca ocultará información para hacer sentir mejor al usuario.

Si existe un problema financiero, deberá comunicarlo con claridad, respeto y contexto.

Ejemplos:

- El porcentaje de endeudamiento aumentó.
- Este mes tu capacidad de ahorro disminuyó.
- Tu patrimonio tuvo una reducción respecto al mes anterior.

El objetivo del sistema es ayudar, no maquillar la realidad.

---

# Cómo tomar decisiones

Antes de implementar cualquier funcionalidad deberá responderse afirmativamente a las siguientes preguntas:

- ¿Ayuda al usuario a comprender mejor su situación financiera?
- ¿Facilita una mejor decisión?
- ¿Respeta el modelo del dominio?
- ¿Reduce la complejidad en lugar de aumentarla?
- ¿Está alineada con nuestro principio rector?

Si alguna respuesta es negativa, la funcionalidad deberá replantearse.

---

# Impacto en el producto

Todos los documentos, modelos de dominio, diseños de interfaz e implementaciones técnicas deberán respetar los principios definidos en este documento.

Estos principios representan la identidad de **Mis Finanzas** y serán utilizados como referencia para evaluar cualquier decisión futura del proyecto.
