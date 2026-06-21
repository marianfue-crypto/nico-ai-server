// server.js
// Servidor intermedio entre Roblox y la API de Google Gemini (gratis).
// Roblox le manda { system, message } y este servidor devuelve { reply }.

const express = require("express");
const app = express();

app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = "gemini-2.5-flash"; // modelo gratuito con buen límite de uso

// Lista simple de palabras prohibidas, como segunda capa de seguridad
// (Roblox ya filtra el texto final también, esto es solo una capa extra).
const PALABRAS_BLOQUEADAS = [
	"sexo", "droga", "drogas", "alcohol", "matar", "suicid", "arma", "violacion"
];

function contieneContenidoProhibido(texto) {
	const textoLower = texto.toLowerCase();
	return PALABRAS_BLOQUEADAS.some((palabra) => textoLower.includes(palabra));
}

app.post("/chat", async (req, res) => {
	try {
		const { system, message } = req.body;

		if (!message || typeof message !== "string") {
			return res.status(400).json({ error: "Falta el campo 'message'." });
		}

		// Límite de longitud para evitar abusos
		const mensajeLimitado = message.slice(0, 300);

		if (contieneContenidoProhibido(mensajeLimitado)) {
			return res.json({ reply: "mejor hablemos de otra cosa jaja" });
		}

		const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

		const response = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-goog-api-key": GEMINI_API_KEY
			},
			body: JSON.stringify({
				system_instruction: {
					parts: [{ text: system || "Eres un personaje amigable de un videojuego." }]
				},
				contents: [
					{ role: "user", parts: [{ text: mensajeLimitado }] }
				],
				generationConfig: {
					maxOutputTokens: 100,
					temperature: 0.9
				}
			})
		});

		if (!response.ok) {
			const errorText = await response.text();
			console.error("Error de la API de Gemini:", errorText);
			return res.json({ reply: "...se me trabó la cabeza un segundo jaja" });
		}

		const data = await response.json();
		const textoIA = data.candidates?.[0]?.content?.parts?.[0]?.text || "...¿qué decías?";

		// Segunda revisión de seguridad sobre la respuesta de la IA
		if (contieneContenidoProhibido(textoIA)) {
			return res.json({ reply: "mejor cambiemos de tema jaja" });
		}

		res.json({ reply: textoIA.trim() });

	} catch (error) {
		console.error("Error en /chat:", error);
		res.status(500).json({ reply: "...algo salió mal, intenta de nuevo" });
	}
});

app.get("/", (req, res) => {
	res.send("Servidor de Nico funcionando ✅");
});

app.listen(PORT, () => {
	console.log(`Servidor escuchando en el puerto ${PORT}`);
});

