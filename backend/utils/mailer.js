const fs = require('fs');
const path = require('path');
const { Resend } = require("resend");

require("dotenv").config();

const resend = new Resend(process.env.RESEND_API);

function renderTemplate(templatePath, data) {
  let html = fs.readFileSync(templatePath, "utf8");

  // Simple mustache-style replacement
  for (const key in data) {
    const value =
      typeof data[key] === "string" || typeof data[key] === "number"
        ? data[key]
        : JSON.stringify(data[key]);

    html = html.replace(new RegExp(`{{${key}}}`, "g"), value);
  }

  return html;
}

function renderOrderItems(html, items) {
  const itemBlock = html.match(/{{#items}}([\s\S]*?){{\/items}}/);

  if (!itemBlock) return html;

  const rowTemplate = itemBlock[1];

  const rows = items
    .map(item =>
      rowTemplate
        .replace(/{{quantity}}/g, item.quantity)
        .replace(/{{name}}/g, item.name)
        .replace(/{{category}}/g, item.category || "")
        .replace(/{{price}}/g, item.price)
    )
    .join("");

  return html.replace(itemBlock[0], rows);
}

async function sendConciergeMail(payload) {
  const htmlPath = path.join(process.cwd(), "emails/concierge.html");

  const html = renderTemplate(htmlPath, {
    name: payload.name,
    email: payload.email,
    message: payload.message,
    date: payload.date
  });

  return resend.emails.send({
    from: "Kaleeswari <kaleeswari@resend.dev>",
    to: [process.env.RECIPIENT_MAIL],
    subject: "New Concierge Inquiry",
    html
  });
}

async function sendOrderMail(payload) {
  const htmlPath = path.join(process.cwd(), "emails/order.html");

  let html = renderTemplate(htmlPath, {
    id: payload.id,
    total: payload.total,
    adminUrl: process.env.ADMIN_URL,
    "customer.name": payload.customer.name,
    "customer.phone": payload.customer.phone,
    "customer.email": payload.customer.email,
    "customer.address": payload.customer.address
  });

  html = renderOrderItems(html, payload.items);

  return resend.emails.send({
    from: "Kaleeswari Orders <kaleeswari@resend.dev>",
    to: [process.env.RECIPIENT_MAIL],
    subject: `New Order ${payload.id}`,
    html
  });
}

module.exports = {
  sendConciergeMail,
  sendOrderMail
}
