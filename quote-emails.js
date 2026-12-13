const site = 'https://web.theemporiashop.com';

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function layout({ heading, emphasis, reference, content, action, href }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#efede6;color:#191916;font:16px/1.55 Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#efede6">
<tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#fcfaf4;border-radius:18px;overflow:hidden">
<tr><td style="padding:24px 6%;font:bold 22px Arial,sans-serif;letter-spacing:-1px">
  <a href="${site}/" style="color:#191916;text-decoration:none"><img src="${site}/assets/icons/icon-96.png" alt="" width="32" height="32" style="vertical-align:middle"> Emporia Web Studio</a>
</td></tr>
<tr><td style="padding:12px 6% 30px;font:16px/1.55 Arial,sans-serif;overflow-wrap:anywhere">
  <div style="color:#a82d12;font:bold 12px Arial,sans-serif;letter-spacing:1.3px">QUOTE REQUEST &nbsp;·&nbsp; ${reference}</div>
  <h1 style="margin:15px 0 20px;font:bold 36px/1.1 Arial,sans-serif;letter-spacing:-1.6px">${heading} <em style="font:italic 40px/1.05 Georgia,serif">${emphasis}</em></h1>
  ${content}
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px"><tr>
    <td bgcolor="#fa4925" style="border-radius:28px;padding:14px 22px"><a href="${href}" style="color:#161410;font:bold 16px Arial,sans-serif;text-decoration:none">${action} &nbsp;↗</a></td>
  </tr></table>
</td></tr>
<tr><td align="center" style="background:#fff"><img src="${site}/assets/images/harbour-share.jpg" alt="Colourful row houses above St. John’s harbour" width="520" style="display:block;width:100%;max-width:520px;height:auto"></td></tr>
<tr><td style="padding:22px 6%;background:#191916;color:#fcfaf4;font:14px/1.6 Arial,sans-serif">
  <strong>Emporia Web Studio</strong> · St. John’s, NL<br>A division of The Emporia Shop<br>
  <a href="mailto:support@theemporiashop.com" style="color:#fcfaf4">support@theemporiashop.com</a>
</td></tr></table>
</td></tr></table></body></html>`;
}

export function studioEmail(quote, inbox, reference) {
  const details = [
    ['Name', quote.name], ['Business', quote.business], ['Email', quote.email],
    ['Phone', quote.phone], ['Project details', quote.message]
  ];
  const content = details.map(([label, value]) => `
    <p style="border-top:1px solid #d8d6ce;padding-top:12px;margin:12px 0;word-break:break-word">
      <strong>${label}</strong><br>${escapeHtml(value).replace(/\r?\n/g, '<br>')}
    </p>`).join('');
  return {
    to: [inbox],
    reply_to: quote.email,
    subject: `Website quote request from ${quote.business} [${reference}]`,
    text: [reference, ...details.map(([label, value]) => label + ': ' + value)].join('\n'),
    html: layout({
      heading: 'New project', emphasis: 'inquiry.', reference, content,
      action: 'Reply to customer', href: 'mailto:' + encodeURIComponent(quote.email).replace('%40', '@')
    })
  };
}

export function customerEmail(email, inbox, reference) {
  const next = 'We’ll review your project and get in touch by email or phone to discuss the details and pricing.';
  const followUp = 'Have a logo, photos or a website you like? Reply to this email to send them our way.';
  return {
    to: [email],
    reply_to: inbox,
    subject: `We received your quote request · Emporia Web Studio [${reference}]`,
    text: [
      'Thanks for contacting Emporia Web Studio.', 'Quote request ' + reference,
      next, followUp, 'See our work at ' + site + '/work', 'Emporia Web Studio · St. John’s, NL', inbox
    ].join('\n\n'),
    html: layout({
      heading: 'Thanks for', emphasis: 'getting in touch.', reference,
      content: `<p>We received your website quote request. ${next}</p><p>${followUp}</p>`,
      action: 'See our work', href: site + '/work'
    })
  };
}
