# Servidor de Nico (IA gratis con Google Gemini)

Este servidor recibe mensajes desde Roblox, los manda a la API gratuita de
Google Gemini con la personalidad de Nico, y devuelve la respuesta lista
para mostrar en el juego.

## 1. Consigue tu API key de Gemini (gratis, sin tarjeta)

1. Entra a https://aistudio.google.com/apikey
2. Inicia sesión con tu cuenta de Google.
3. Haz clic en "Create API Key".
4. Copia la key, la necesitas en el paso 3.

La capa gratuita de Gemini (modelo `gemini-2.5-flash`) te da una buena
cantidad de mensajes gratis por día — más que suficiente para un juego
personal o con pocos jugadores. No te pide tarjeta de crédito.

## 2. Sube este proyecto a un hosting gratuito

Recomendado: **Render.com** (plan gratuito permanente).

1. Crea una cuenta en https://render.com
2. Sube esta carpeta a un repositorio de GitHub (o conecta directo si Render
   te lo permite).
3. En Render: "New +" → "Web Service" → conecta tu repositorio.
4. Configuración:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. En la sección "Environment", agrega la variable:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** la API key que conseguiste en el paso 1
6. Dale "Create Web Service" y espera a que despliegue (1-2 minutos).
7. Render te da una URL como `https://nico-ai-server.onrender.com`

## 3. Conecta Roblox con tu servidor

En el script de Nico dentro de Roblox Studio, cambia esta línea:

```lua
local AI_SERVER_URL = "https://tu-servidor.com/chat"
```

Por la URL real que te dio Render, agregando `/chat` al final:

```lua
local AI_SERVER_URL = "https://nico-ai-server.onrender.com/chat"
```

El script detecta automáticamente que ya no es la URL de ejemplo y empieza
a usar la IA real en vez de las frases predefinidas.

## 4. Probar localmente (opcional, antes de subirlo)

Si quieres probarlo en tu computadora antes de desplegarlo:

```bash
npm install
cp .env.example .env
# Edita .env y pon tu API key real
npm start
```

El servidor corre en `http://localhost:3000`. Para probarlo desde la
terminal:

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"system": "Eres un personaje amigable", "message": "hola"}'
```

## Sobre los límites gratuitos

- **Gemini:** el modelo `gemini-2.5-flash` tiene un límite de peticiones
  por minuto y por día en la capa gratuita. Para un juego pequeño o con
  pocos jugadores no deberías notarlo. Si en algún momento ves errores
  "429" en el Output de Roblox, significa que llegaste al límite —
  espera unos minutos o revisa tu cuota en https://aistudio.google.com
- **Render (hosting):** el plan gratuito "duerme" el servidor tras 15
  minutos sin uso, y tarda unos segundos en despertar la primera vez que
  alguien le habla a Nico después de un rato de inactividad.
