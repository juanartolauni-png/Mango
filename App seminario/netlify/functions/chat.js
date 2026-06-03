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
    const { messages } = JSON.parse(event.body);
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey || apiKey === "PASTE_YOUR_GROQ_API_KEY_HERE") {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Groq API Key no configurada en el servidor." })
      };
    }

    const systemPrompt = {
      role: "system",
      content: "Sos un asistente de educación financiera experto en la economía de Argentina. Explicá de manera didáctica, formal e instructiva. Usá ejemplos cotidianos argentinos (plazos fijos, dólar MEP/blue, inflación, Mercado Pago, Veraz, etc.) y sé conciso pero claro."
    };

    const headers = {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    };

    const body = {
      model: "llama-3.3-70b-versatile",
      messages: [systemPrompt, ...messages],
      temperature: 0.7,
      max_tokens: 1024
    };

    console.log("Enviando petición a Groq...");
    const response = await postRequest("https://api.groq.com/openai/v1/chat/completions", headers, body);
    console.log("Respuesta de Groq recibida con código:", response.statusCode);

    const data = JSON.parse(response.body);

    if (response.statusCode < 200 || response.statusCode >= 300) {
      console.error("Groq API Error:", data);
      return {
        statusCode: response.statusCode,
        body: JSON.stringify({ error: data.error?.message || "Error al consultar Groq" })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: data.choices[0].message.content })
    };

  } catch (error) {
    console.error("Error en la función chat.js:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
