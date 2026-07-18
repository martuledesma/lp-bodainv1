# Confirmaciones con Google Sheets

1. Crea un Google Sheet nuevo.
2. En el Sheet, abre `Extensiones > Apps Script`.
3. Borra el codigo inicial y pega el contenido de `google-apps-script.js`.
4. Guarda el proyecto.
5. En Apps Script, entra a `Deploy > New deployment`.
6. En tipo de deployment, elige `Web app`.
7. Configura:
   - Execute as: `Me`
   - Who has access: `Anyone`
8. Haz clic en `Deploy`, autoriza permisos y copia la URL del Web App.
9. En `script.js`, pega esa URL en:

```js
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/...";
```

Cada confirmacion agregara una fila por invitado en la pestana `Confirmaciones`.

## Si no aparece la pestana

1. En Apps Script pega nuevamente el codigo actualizado de `google-apps-script.js`.
2. Guarda.
3. Abre `Deploy > Manage deployments`.
4. Toca el lapiz para editar el deployment.
5. En `Version`, elige `New version`. Este paso es obligatorio.
6. Toca `Deploy`.
7. Abre la URL terminada en `/exec` en el navegador.
8. Si mandas un RSVP y algo falla, revisa si aparece una pestana `Errores`.

Si ves `ok: true`, la pestana `Confirmaciones` deberia aparecer en el Google Sheet.
