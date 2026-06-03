const https = require('https');

function postRequest(url, headers, body) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'POST',
      headers: headers
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          body: data
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(JSON.stringify(body));
    req.end();
  });
}

exports.handler = async function(event, context) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const { question, userDefinition, keywords } = JSON.parse(event.body);
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey || apiKey === "PASTE_YOUR_GROQ_API_KEY_HERE") {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Groq API Key no configurada en el servidor." })
      };
    }

    const systemPrompt = `Sos un calificador de exámenes de educación financiera. Tu tarea es evaluar la respuesta del alumno para una pregunta/concepto.
Debes responder ÚNICAMENTE con un objeto JSON válido (sin markdown, sin bloques de código, solo el texto JSON limpio) que contenga dos claves:
- "correct": un valor booleano (true si la respuesta demuestra comprensión conceptual aceptable, false si es incorrecta o incoherente).
- "explanation": una explicación muy breve (1 o 2 oraciones) y didáctica sobre por qué es correcta o cómo mejorarla, usando modismos y referencias financieras de Argentina si aplica.

Criterios de evaluación:
- La pregunta original es: "${question}"
- La respuesta del alumno es: "${userDefinition}"
- Palabras clave sugeridas (no obligatorias, pero útiles): ${keywords.join(', ')}
Evalúa con criterio pedagógico. Si la respuesta tiene sentido y demuestra el concepto, márcala como correcta (true) aunque le falte precisión técnica avanzada.`;

    const headers = {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    };

    const body = {
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: systemPrompt }],
      temperature: 0.3,
      max_tokens: 300,
      response_format: { type: "json_object" }
    };

    console.log("Enviando petición de evaluación a Groq...");
    const response = await postRequest("https://api.groq.com/openai/v1/chat/completions", headers, body);
    console.log("Respuesta de Groq de evaluación recibida con código:", response.statusCode);

    const data = JSON.parse(response.body);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      console.error("Groq API Error en evaluación:", data);
      return {
        statusCode: response.statusCode,
        body: JSON.stringify({ error: data.error?.message || "Error al consultar Groq" })
      };
    }

    const resultText = data.choices[0].message.content;
    const resultJson = JSON.parse(resultText);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resultJson)
    };

  } catch (error) {
    console.error("Error en la función evaluate.js:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
