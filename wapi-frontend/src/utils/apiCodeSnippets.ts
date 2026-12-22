/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiEndpoint, ApiSection } from "@/src/data/ApiDocs";

export const getBaseUrl = (): string => {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "https://api.yourdomain.com";
};

export const generateCurl = (endpoint: ApiEndpoint, baseUrl: string): string => {
  const fullUrl = `${baseUrl}${endpoint.path}`;
  const lines: string[] = [`curl -X ${endpoint.method} "${fullUrl}"`];
  lines.push('  -H "Content-Type: application/json"');
  lines.push('  -H "x-api-key: YOUR_API_KEY"');

  if (endpoint.payload && (endpoint.method === "POST" || endpoint.method === "PUT")) {
    const jsonStr = JSON.stringify(endpoint.payload, null, 2);
    lines.push(`  -d '${jsonStr}'`);
  }

  return lines.join(" \\\n");
};

export const generatePython = (endpoint: ApiEndpoint, baseUrl: string): string => {
  const fullUrl = `${baseUrl}${endpoint.path}`;
  const lines: string[] = [
    "import requests",
    "",
    `url = "${fullUrl}"`,
    "headers = {",
    '    "Content-Type": "application/json",',
    '    "x-api-key": "YOUR_API_KEY"',
    "}"
  ];

  if (endpoint.payload && (endpoint.method === "POST" || endpoint.method === "PUT")) {
    lines.push(`payload = ${JSON.stringify(endpoint.payload, null, 4)}`);
    lines.push("");
    lines.push(`response = requests.${endpoint.method.toLowerCase()}(url, json=payload, headers=headers)`);
  } else {
    lines.push("");
    lines.push(`response = requests.${endpoint.method.toLowerCase()}(url, headers=headers)`);
  }

  lines.push("print(response.status_code)");
  lines.push("print(response.json())");

  return lines.join("\n");
};

export const generateNode = (endpoint: ApiEndpoint, baseUrl: string): string => {
  const fullUrl = `${baseUrl}${endpoint.path}`;
  const lines: string[] = [
    "const axios = require('axios');",
    "",
    `const url = '${fullUrl}';`,
    "const headers = {",
    "  'Content-Type': 'application/json',",
    "  'x-api-key': 'YOUR_API_KEY'",
    "};"
  ];

  if (endpoint.payload && (endpoint.method === "POST" || endpoint.method === "PUT")) {
    lines.push(`const data = ${JSON.stringify(endpoint.payload, null, 2)};`);
    lines.push("");
    lines.push(`axios.${endpoint.method.toLowerCase()}(url, data, { headers })`);
  } else {
    lines.push("");
    lines.push(`axios.${endpoint.method.toLowerCase()}(url, { headers })`);
  }

  lines.push("  .then((response) => console.log(response.data))");
  lines.push("  .catch((error) => console.error(error?.response?.data || error.message));");

  return lines.join("\n");
};

export const generatePhp = (endpoint: ApiEndpoint, baseUrl: string): string => {
  const fullUrl = `${baseUrl}${endpoint.path}`;
  const lines: string[] = [
    "<?php",
    "$curl = curl_init();",
    "",
    "curl_setopt_array($curl, array(",
    `  CURLOPT_URL => '${fullUrl}',`,
    "  CURLOPT_RETURNTRANSFER => true,",
    "  CURLOPT_ENCODING => '',",
    "  CURLOPT_MAXREDIRS => 10,",
    "  CURLOPT_TIMEOUT => 30,",
    "  CURLOPT_FOLLOWLOCATION => true,",
    "  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,",
    `  CURLOPT_CUSTOMREQUEST => '${endpoint.method}',`
  ];

  if (endpoint.payload && (endpoint.method === "POST" || endpoint.method === "PUT")) {
    const jsonStr = JSON.stringify(endpoint.payload, null, 4);
    lines.push(`  CURLOPT_POSTFIELDS => json_encode(${jsonStr}),`);
  }

  lines.push("  CURLOPT_HTTPHEADER => array(");
  lines.push("    'Content-Type: application/json',");
  lines.push("    'x-api-key: YOUR_API_KEY'");
  lines.push("  ),");
  lines.push("));");
  lines.push("");
  lines.push("$response = curl_exec($curl);");
  lines.push("curl_close($curl);");
  lines.push("echo $response;");
  lines.push("?>");

  return lines.join("\n");
};

export const generatePostmanCollection = (sections: ApiSection[], baseUrl: string) => {
  const items = sections.map((section) => ({
    name: section.title,
    description: section.description,
    item: section.endpoints.map((ep) => {
      const urlPath = ep.path.replace(/^\//, "").split("/");
      const request: any = {
        name: ep.title,
        description: ep.description || "",
        request: {
          method: ep.method,
          header: [
            {
              key: "Content-Type",
              value: "application/json",
              type: "text"
            },
            {
              key: "x-api-key",
              value: "{{apiKey}}",
              type: "text",
              description: "API Key generated from Integration Tools -> API Credentials"
            }
          ],
          url: {
            raw: `{{baseUrl}}${ep.path}`,
            host: ["{{baseUrl}}"],
            path: urlPath
          }
        },
        response: ep.response
          ? [
              {
                name: "Successful Response",
                originalRequest: {
                  method: ep.method,
                  header: [],
                  url: {
                    raw: `{{baseUrl}}${ep.path}`,
                    host: ["{{baseUrl}}"],
                    path: urlPath
                  }
                },
                status: "OK",
                code: 200,
                _postman_previewlanguage: "json",
                header: [{ key: "Content-Type", value: "application/json" }],
                body: JSON.stringify(ep.response, null, 2)
              }
            ]
          : []
      };

      if (ep.payload && (ep.method === "POST" || ep.method === "PUT")) {
        request.request.body = {
          mode: "raw",
          raw: JSON.stringify(ep.payload, null, 2),
          options: {
            raw: {
              language: "json"
            }
          }
        };
      }

      return request;
    })
  }));

  return {
    info: {
      _postman_id: "api-v1-" + Date.now(),
      name: "Omnichannel Messaging Gateway REST API (v1)",
      description: "Standard REST API collection for messaging, broadcast campaigns, templates, and contact management. Zero brand references. Fully white-labeled.",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    variable: [
      {
        key: "baseUrl",
        value: baseUrl,
        type: "string",
        description: "Your server domain or base URL"
      },
      {
        key: "apiKey",
        value: "YOUR_API_KEY_HERE",
        type: "string",
        description: "Your personal API Key from API Credentials"
      }
    ],
    item: items
  };
};

export const downloadPostmanCollection = (sections: ApiSection[]) => {
  const baseUrl = getBaseUrl();
  const collection = generatePostmanCollection(sections, baseUrl);
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(collection, null, 2));
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", "messaging_api_v1.postman_collection.json");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};


const escapeHtml = (str: string): string => {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};

export const generateMarkdownDocumentation = (sections: ApiSection[], baseUrl: string): string => {
  let md = `# REST API Documentation (v1)\n\n`;
  md += `Base URL: \`${baseUrl}\`\n\n`;
  md += `## Authentication\n\n`;
  md += `All API requests must include your API Key in the request header:\n\n`;
  md += `| Header | Format | Description |\n`;
  md += `| --- | --- | --- |\n`;
  md += `| \`x-api-key\` | \`wapi_live_...\` | Recommended authentication header |\n`;
  md += `| \`Authorization\` | \`ApiKey wapi_live_...\` | Standard authorization header |\n`;
  md += `| \`Content-Type\` | \`application/json\` | Required for POST & PUT |\n\n`;
  md += `---` + `\n\n`;

  md += `## Table of Contents\n\n`;
  sections.forEach((sec, sIdx) => {
    md += `${sIdx + 1}. **${sec.title}**\n`;
    sec.endpoints.forEach((ep) => {
      const anchor = ep.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      md += `   - [${ep.method} ${ep.path}](#${anchor})\n`;
    });
  });
  md += `\n---` + `\n\n`;

  sections.forEach((sec) => {
    md += `## ${sec.title}\n\n`;
    md += `${sec.description}\n\n`;

    sec.endpoints.forEach((ep) => {
      md += `### ${ep.title}\n\n`;
      if (ep.description) {
        md += `${ep.description}\n\n`;
      }
      md += `**Method & Endpoint:**\n`;
      md += `\`\`\`http\n${ep.method} ${baseUrl}${ep.path}\n\`\`\`\n\n`;

      if (ep.params && ep.params.length > 0) {
        md += `**Parameters:**\n\n`;
        md += `| Name | Type | Required | Description |\n`;
        md += `| --- | --- | --- | --- |\n`;
        ep.params.forEach((p) => {
          md += `| \`${p.name}\` | \`${p.type}\` | ${p.required ? "Yes" : "No"} | ${p.description || "-"} |\n`;
        });
        md += `\n`;
      }

      if (ep.payload && (ep.method === "POST" || ep.method === "PUT")) {
        md += `**Request Body (JSON):**\n\n`;
        md += `\`\`\`json\n${JSON.stringify(ep.payload, null, 2)}\n\`\`\`\n\n`;
      }

      md += `**Example Request (cURL):**\n\n`;
      md += `\`\`\`bash\n${generateCurl(ep, baseUrl)}\n\`\`\`\n\n`;

      if (ep.response) {
        md += `**Response (200 OK):**\n\n`;
        md += `\`\`\`json\n${JSON.stringify(ep.response, null, 2)}\n\`\`\`\n\n`;
      }

      md += `---` + `\n\n`;
    });
  });

  return md;
};

export const downloadMarkdownDocumentation = (sections: ApiSection[]) => {
  const baseUrl = getBaseUrl();
  const mdContent = generateMarkdownDocumentation(sections, baseUrl);
  const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", url);
  downloadAnchor.setAttribute("download", "messaging_api_documentation_v1.md");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
};

export const downloadHtmlDocumentation = (sections: ApiSection[]) => {
  const baseUrl = getBaseUrl();
  const dateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  
  let endpointsHtml = "";
  sections.forEach((sec, sIdx) => {
    endpointsHtml += `<section id="sec-${sec.id}" class="section-card">
      <div class="section-header">
        <span class="section-badge">Module ${sIdx + 1}</span>
        <h2>${sec.title}</h2>
        <p>${sec.description}</p>
      </div>`;

    sec.endpoints.forEach((ep) => {
      const methodClass = ep.method.toLowerCase();
      let paramsHtml = "";
      if (ep.params && ep.params.length > 0) {
        paramsHtml = `<div class="params-block">
          <h4>Parameters</h4>
          <table>
            <thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
            <tbody>
              ${ep.params.map((p) => `<tr><td><code>${p.name}</code></td><td><span class="type-badge">${p.type}</span></td><td>${p.required ? '<span class="req">Yes</span>' : "No"}</td><td>${p.description || "-"}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>`;
      }

      let payloadHtml = "";
      if (ep.payload && (ep.method === "POST" || ep.method === "PUT")) {
        payloadHtml = `<div class="code-box">
          <div class="code-header">Request Payload (JSON)</div>
          <pre><code>${escapeHtml(JSON.stringify(ep.payload, null, 2))}</code></pre>
        </div>`;
      }

      let responseHtml = "";
      if (ep.response) {
        responseHtml = `<div class="code-box">
          <div class="code-header">Success Response (200 OK)</div>
          <pre><code>${escapeHtml(JSON.stringify(ep.response, null, 2))}</code></pre>
        </div>`;
      }

      const curlSnippet = generateCurl(ep, baseUrl);

      endpointsHtml += `<div class="endpoint-card">
        <div class="endpoint-top">
          <span class="method-tag ${methodClass}">${ep.method}</span>
          <span class="path-text">${ep.path}</span>
        </div>
        <h3>${ep.title}</h3>
        ${ep.description ? `<p class="ep-desc">${ep.description}</p>` : ""}
        ${paramsHtml}
        <div class="code-box">
          <div class="code-header">cURL Request Example</div>
          <pre><code>${escapeHtml(curlSnippet)}</code></pre>
        </div>
        ${payloadHtml}
        ${responseHtml}
      </div>`;
    });

    endpointsHtml += `</section>`;
  });

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>REST API Developer Documentation (v1)</title>
  <style>
    :root {
      --primary: #059669;
      --primary-light: #ecfdf5;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --border: #e2e8f0;
      --code-bg: #0f172a;
      --code-text: #e2e8f0;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b0f19;
        --card-bg: #111827;
        --text: #f8fafc;
        --text-muted: #94a3b8;
        --border: #1f2937;
        --code-bg: #030712;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; padding: 24px; }
    .container { max-width: 1100px; margin: 0 auto; }
    .header { background: var(--card-bg); border: 1px solid var(--border); border-radius: 16px; padding: 32px; margin-bottom: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap; }
    h1 { font-size: 28px; font-weight: 800; color: var(--text); }
    .meta { color: var(--text-muted); font-size: 14px; margin-top: 6px; }
    .print-btn { background: var(--primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 14px; display: inline-flex; align-items: center; gap: 8px; }
    .print-btn:hover { opacity: 0.9; }
    .auth-box { margin-top: 24px; padding: 16px 20px; background: var(--primary-light); border-radius: 12px; border: 1px solid rgba(5,150,105,0.2); font-size: 14px; }
    .auth-box code { font-weight: 700; color: var(--primary); }
    .section-card { margin-bottom: 40px; }
    .section-header { margin-bottom: 20px; }
    .section-badge { display: inline-block; font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em; color: var(--primary); background: var(--primary-light); padding: 3px 10px; border-radius: 6px; margin-bottom: 6px; }
    .section-header h2 { font-size: 22px; font-weight: 700; }
    .section-header p { color: var(--text-muted); font-size: 14px; }
    .endpoint-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 14px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
    .endpoint-top { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-family: monospace; font-size: 14px; }
    .method-tag { font-weight: 800; font-size: 12px; padding: 4px 10px; border-radius: 6px; color: white; }
    .method-tag.post { background: #059669; }
    .method-tag.get { background: #0284c7; }
    .method-tag.delete { background: #e11d48; }
    .method-tag.put { background: #d97706; }
    .path-text { font-weight: 700; font-size: 15px; }
    .endpoint-card h3 { font-size: 18px; margin-bottom: 6px; }
    .ep-desc { color: var(--text-muted); font-size: 13px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin: 12px 0 20px 0; }
    th { text-align: left; padding: 8px 12px; background: rgba(0,0,0,0.03); border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: 11px; text-transform: uppercase; }
    td { padding: 10px 12px; border-bottom: 1px solid var(--border); }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; }
    .type-badge { font-family: monospace; font-size: 11px; background: rgba(0,0,0,0.05); padding: 2px 6px; border-radius: 4px; }
    .req { color: #e11d48; font-weight: 700; font-size: 11px; }
    .code-box { background: var(--code-bg); border-radius: 10px; overflow: hidden; margin-top: 14px; }
    .code-header { background: rgba(255,255,255,0.08); padding: 8px 14px; font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
    pre { padding: 14px; overflow-x: auto; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; color: var(--code-text); line-height: 1.5; }
    @media print {
      body { background: white; color: black; padding: 0; }
      .print-btn { display: none; }
      .endpoint-card { page-break-inside: avoid; border: 1px solid #ccc; box-shadow: none; }
      .code-box { background: #f8fafc; border: 1px solid #ddd; }
      pre, code { color: black; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="header-top">
        <div>
          <h1>REST API Developer Documentation</h1>
          <p class="meta">Version 1.0 • Generated on ${dateStr} • Base URL: <code>${baseUrl}</code></p>
        </div>
        <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
      </div>
      <div class="auth-box">
        <strong>Authentication:</strong> Pass your API Key in the HTTP header: <code>x-api-key: YOUR_API_KEY</code> or <code>Authorization: ApiKey YOUR_API_KEY</code>.
      </div>
    </div>
    ${endpointsHtml}
  </div>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", url);
  downloadAnchor.setAttribute("download", "messaging_api_documentation_v1.html");
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
};
