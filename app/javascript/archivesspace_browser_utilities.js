// Minimal utilities module for ArchivesSpace Browser
// 
// If your app already has a utilities module with these functions,
// you can use that instead. The ArchivesSpace Browser includes
// these inline by default, but this is provided for consistency.

export function rootPath() {
  return document.querySelector('meta[name="app-root"]')?.content || '';
}

export function htmlToElement(html) {
  const template = document.createElement('template');
  html = html.trim();
  template.innerHTML = html;
  return template.content.firstChild;
}

export function generateElement(name, classes) {
  const el = document.createElement(name);
  if (typeof classes == 'string') {
    classes = [classes];
  }
  if (classes) {
    classes.forEach(function(c) { el.classList.add(c) });
  }
  return el;
}

export function setElementAttributes(el, attributes) {
  for (let attr in attributes) {
    el.setAttribute(attr, attributes[attr]);
  }
  return el;
}

export function appendChildren(el, children) {
  children.forEach(function(child) {
    el.appendChild(child);
  });
  return el;
}

export function hidden(el) {
  return el.classList.contains('hidden');
}

export function show(el) {
  el.classList.remove('hidden');
}

export function hide(el) {
  if (!hidden(el)) {
    el.classList.add('hidden');
  }
}

export function getUrl(url, callback) {
  const request = new XMLHttpRequest();

  request.onreadystatechange = function() {
    if (request.readyState == 4 && request.status == 200) {
      callback(request.responseText);
    }
  }

  request.open('GET', url, true);
  const token = document.querySelector('meta[name="csrf-token"]').content;
  request.setRequestHeader('X-CSRF-Token', token);
  request.setRequestHeader('Content-Type', 'application/json');
  request.send();
}

export function getUrlWithParams(url, params, callback) {
  if (params) {
    let qStrings = [];
    for (let key in params) {
      qStrings.push(key + '=' + encodeURIComponent(params[key]))
    }
    if (qStrings.length > 0) {
      url = url + '?' + qStrings.join('&');
    }
  }
  getUrl(url, callback);
}
