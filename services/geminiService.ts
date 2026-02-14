
import { Message, UserData, Source } from "../types";
import { STOCK } from "../constants";

export async function laadVoorraad(): Promise<void> {
  const proxies = [
    "https://api.allorigins.win/raw?url=",
    "https://corsproxy.io/?",
    "https://api.codetabs.com/v1/proxy?quest="
  ];
  
  const targetUrl = "https://wimprins.nl/vehicles.json?task=inventory&rid=10&world=all&page=1&limit=999";

  for (const proxy of proxies) {
    try {
      const response = await fetch(proxy + encodeURIComponent(targetUrl));
      if (!response.ok) continue;
      
      const data = await response.json();
      const inventory = data.inventory || (data.contents ? JSON.parse(data.contents).inventory : null);
      
      if (!inventory || !Array.isArray(inventory)) continue;

      const parser = new DOMParser();
      const gevonden = inventory
        .map((html: string) => {
          const doc = parser.parseFromString(html, "text/html");
          const a = doc.querySelector("a");
          const href = a?.getAttribute("href") || "";
          if (!href || href.length < 5) return null;

          const specs: Record<string, string> = {};
          doc.querySelectorAll('dt').forEach(dt => {
            const dd = dt.nextElementSibling;
            if (dd) specs[dt.textContent?.trim() || ''] = dd.textContent?.trim() || '';
          });

          const prijsMatch = (doc.body.textContent || "").match(/€\s*[\d\.,]+/);
          
          const img = doc.querySelector("img");
          let imageUrl = img?.getAttribute('data-src') || img?.getAttribute('src') || "";
          if (imageUrl && !imageUrl.startsWith('http')) {
            imageUrl = "https://wimprins.nl" + (imageUrl.startsWith('/') ? '' : '/') + imageUrl;
          }

          return {
            id: href.split("-").pop() || Math.random().toString(),
            brand: (doc.querySelector("h2, h3")?.textContent || "").split(" ")[0],
            model: (doc.querySelector("h2, h3")?.textContent || "").split(" ").slice(1).join(" "),
            year: parseInt(specs['Bouwjaar'] || "0"),
            price: prijsMatch ? prijsMatch[0].replace(/\s/g, "") : "Op aanvraag",
            mileage: specs['KM-stand'] || "",
            power: specs['Vermogen'] || "", 
            displacement: specs['Cilinderinhoud'] || "",
            cylinders: specs['Aantal cilinders'] || "",
            fuel: specs['Brandstof'] || "", 
            color: specs['Kleur'] || "",
            url: "https://wimprins.nl" + href,
            imageUrl: imageUrl,
            description: doc.body.textContent?.trim().slice(0, 200) || ""
          };
        })
        .filter(Boolean);

      if (gevonden.length > 0) {
        STOCK.length = 0;
        STOCK.push(...gevonden);
        console.log("Showroom gesynchroniseerd: " + STOCK.length + " auto's.");
        return; 
      }
    } catch (e) {
      console.warn("Proxy switch...");
    }
  }
}

export async function getChatResponse(
  userMessage: string, 
  history: Message[], 
  userData?: UserData
): Promise<{ text: string, sources?: Source[] }> {
  try {
    // Context voorbereiden
    const stockContext = STOCK.slice(0, 100).map(a =>
      `${a.brand} ${a.model} (${a.year}) - ${a.price} [ID:${a.id}]`
    ).join("\n");

    const validHistory = history
      .filter(m => m.id !== '1') 
      .map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

    // Roep de serverless backend aan in plaats van Google direct
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMessage,
        history: validHistory,
        userData,
        stockContext
      })
    });

    if (!response.ok) {
      throw new Error("Fout bij aanroepen backend");
    }

    const data = await response.json();
    return { text: data.text || "Ik kan op dit moment geen specifiek advies geven." };
  } catch (err: any) {
    console.error("BACKEND_ERROR:", err);
    return { text: "Mijn excuses, de verbinding met onze adviseur-module is momenteel verstoord. Neemt u contact met ons op via 0341-257014." };
  }
}
