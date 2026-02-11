import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fetch from "node-fetch";
import cheerio from "cheerio";

const server = new Server(
  {
    name: "gold-vn-server",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

async function getGoldVN() {
  const res = await fetch("https://www.pnj.com.vn/blog/gia-vang/");
  const html = await res.text();
  const $ = cheerio.load(html);

  let sjc = 0;
  let nhan = 0;

  $("table tr").each((i, el) => {
    const text = $(el).text();

    if (text.includes("SJC")) {
      const match = text.match(/\d{1,3}(,\d{3})+/);
      if (match) sjc = parseInt(match[0].replace(/,/g, ""));
    }

    if (text.includes("Nhẫn")) {
      const match = text.match(/\d{1,3}(,\d{3})+/);
      if (match) nhan = parseInt(match[0].replace(/,/g, ""));
    }
  });

  return { sjc, nhan };
}

server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "get_gold_vn",
      description: "Lấy giá vàng Việt Nam (SJC và nhẫn)",
      inputSchema: {
        type: "object",
        properties: {}
      }
    }
  ]
}));

server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "get_gold_vn") {
    const data = await getGoldVN();

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(data)
        }
      ]
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
