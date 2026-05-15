// ArchivesSpace Browser - ES6 Module for Importmap
// 
// This module provides a browser interface for ArchivesSpace records
// 
// Usage in consuming app:
//   import ArchivesspaceBrowser from "archivesspace_browser"
//   
//   document.addEventListener('DOMContentLoaded', function() {
//     const callback = function(data) { 
//       // Handle selected record
//       console.log(data); 
//     }
//     new ArchivesspaceBrowser({ callback: callback });
//   });
//
// Required: Add this meta tag to your layout:
//   <meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
//

// Utility functions - can be imported from utilities module if available
// or included inline for standalone operation

function rootPath() {
  return document.querySelector('meta[name="app-root"]')?.content || '';
}

function htmlToElement(html) {
  const template = document.createElement('template');
  html = html.trim();
  template.innerHTML = html;
  return template.content.firstChild;
}

function generateElement(name, classes) {
  const el = document.createElement(name);
  if (typeof classes == 'string') {
    classes = [classes];
  }
  if (classes) {
    classes.forEach(function(c) { el.classList.add(c) });
  }
  return el;
}

function setElementAttributes(el, attributes) {
  for (let attr in attributes) {
    el.setAttribute(attr, attributes[attr]);
  }
  return el;
}

function appendChildren(el, children) {
  children.forEach(function(child) {
    el.appendChild(child);
  });
  return el;
}

function hidden(el) {
  return el.classList.contains('hidden');
}

function show(el) {
  el.classList.remove('hidden');
}

function hide(el) {
  if (!hidden(el)) {
    el.classList.add('hidden');
  }
}


// Main ArchivesspaceBrowser class
class ArchivesspaceBrowser {
  constructor(options) {
    this.options = options || {};
    console.log("hello from ArchivesSpace Browser")
    this.apiRootPath = rootPath() + '/archivesspace_browser'
    this.rootSelector = '#archivesspace-browser';
    this.rootElement = document.querySelector(this.rootSelector);
    this.callback = this.options.callback;
    
    if (!this.rootElement) {
      throw "No element exists matching " + this.rootSelector;
    }
    else {
      this.generate();
    }
  }

  /* Utility methods */

  getUrl(url, callback) {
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

  getUrlWithParams(url, params, callback) {
    if (params) {
      let qStrings = [];
      for (let key in params) {
        qStrings.push(key + '=' + encodeURIComponent(params[key]))
      }
      if (qStrings.length > 0) {
        url = url + '?' + qStrings.join('&');
      }
    }
    this.getUrl(url, callback);
  }

  generateBackLink(text, href) {
    const link = generateElement('span', ['link','back-link']);
    const textNode = document.createTextNode(text);
    const i = generateElement('i', ['fas','fa-hand-point-left']);
    link.appendChild(i);
    link.appendChild(textNode);
    if (href) {
      link.setAttribute('href', href);
    }
    return link;
  }

  /* Component generation */

  generate() {
    this.generateHeading();
    this.generateResourceTreeComponent();
    this.generateResourceSearchComponent();
    this.generateSelectByUriComponent();
  }

  generateHeading() {
    const heading = generateElement('div');
    heading.setAttribute('id', 'archivesspace-browser-heading');
    heading.innerHTML = "Select record from ArchivesSpace";
    this.rootElement.appendChild(heading);
  }

  generateResourceSearchComponent() {
    const element = generateElement('div');
    element.setAttribute('id', 'resource-search');

    const label = generateElement('label', 'block');
    label.setAttribute('for','resource-search-input');
    label.innerHTML = 'Search resources by title, then select from results';

    const input = generateElement('input');
    setElementAttributes(input, { 
      type: 'text', 
      id: 'resource-search-input', 
      placeholder: 'Begin typing to see matching titles' 
    });

    const results = generateElement('div', 'hidden');
    results.setAttribute('id', 'resource-search-results');

    const loading = generateElement('div', ['loading', 'hidden']);
    const loadingMessage = generateElement('div', ['message']);
    loadingMessage.innerHTML = 'LOADING';
    loading.appendChild(loadingMessage);
    results.appendChild(loading);

    appendChildren(element, [label, input, results]);
    this.resourceSearchLoading = loading;
    this.resourceSearchResults = results;
    this.resourceSearchInput = input;
    this.resourceSearch = element;

    this.resourceSearchInput.addEventListener('input', (e) => {
      this.performResourceSearch(e.target.value);
    });

    this.rootElement.appendChild(this.resourceSearch);
  }

  generateSelectByUriComponent() {
    const element = generateElement('div');
    element.setAttribute('id', 'select-by-uri');

    const label = generateElement('label', 'block');
    label.setAttribute('for','select-by-uri-input');
    label.innerHTML = 'Alternately, paste ArchivesSpace record URI and click "Select"';

    const input = generateElement('input', 'input-group-field');
    setElementAttributes(input, { 
      type: 'text', 
      id: 'select-by-uri-input', 
      placeholder: 'Enter ArchivesSpace URI' 
    });

    const button = generateElement('button', 'button');
    button.setAttribute('id', 'select-by-uri-submit');
    button.innerHTML = "Select"

    button.addEventListener('click', (event) => {
      event.preventDefault();
      const uri = input.value;
      this.getArchivalObjectRecord(uri);
    });

    const inputGroup = htmlToElement('<div class="input-group"></div>');
    const inputGroupButtonWrapper = htmlToElement('<div class="input-group-button"></div>');
    inputGroupButtonWrapper.appendChild(button);
    appendChildren(inputGroup, [input, inputGroupButtonWrapper]);
    appendChildren(element, [label, inputGroup]);
    this.selectByUri = element;
    this.rootElement.appendChild(this.selectByUri);
  }

  generateResourceTreeComponent() {
    const element = generateElement('div', 'hidden');
    element.setAttribute('id', 'resource-tree');

    const label = generateElement('label', 'block');
    label.setAttribute('for','resource-tree');
    label.innerHTML = 'Browse resource contents to find desired record, the click "Select"';

    const backToSearchWrap = generateElement('div');
    backToSearchWrap.setAttribute('id','back-to-search');
    const backToSearch = this.generateBackLink("Back to search");

    backToSearch.addEventListener('click', (e) => {
      this.clearResourceTreeContent();
      hide(this.resourceTree);
      show(this.resourceSearch);
    });

    backToSearchWrap.appendChild(backToSearch);

    const content = generateElement('div', 'resource-tree-content');
    const loading = generateElement('div', ['loading', 'hidden']);
    const loadingMessage = generateElement('div', ['message']);
    loadingMessage.innerHTML = 'LOADING';
    loading.appendChild(loadingMessage);

    appendChildren(element, [backToSearchWrap, label, content, loading]);

    this.resourceTree = element;
    this.resourceTreeContent = content;
    this.resourceTreeLoading = loading;
    this.rootElement.appendChild(this.resourceTree);
  }

  /* API interaction */

  getArchivalObjectRecord(uri) {
    console.log(uri);

    let url = this.apiRootPath + uri;
    url = url.replace(/\/{2}/,'/');

    this.getUrl(url, (data) => {
      this.updateRecordPane(data);

      if (this.callback) {
        this.callback(data);
      }
    });
  }

  updateRecordPane(data) {
    data = JSON.parse(data);
    const recordPane = document.querySelector('#record-pane');
    recordPane.innerHTML = '';
    show(recordPane);
    
    const content = generateElement('div', 'record-pane-content');
    const label = htmlToElement('<div class="heading">Selected record:</div>');
    content.appendChild(label);
    
    const branches = document.querySelectorAll('#resource-tree-level-content .tree-level-branch');
    const leafIndex = branches.length;
    
    for (let i = 0; i < branches.length; i++) {
      const branch = branches[i];
      const levelClass = 'level-' + i;
      const e = generateElement('div', [levelClass, 'tree-level-branch']);
      e.innerText = branch.innerText;
      content.appendChild(e);
    }
    
    const leafLevelClass = 'level-' + leafIndex;
    const leaf = generateElement('div', [leafLevelClass, 'tree-level-leaf']);
    leaf.innerText = data['display_string'] || data['title'];

    if (data['jsonmodel_type'] != 'archival_object') {
      leaf.innerText = leaf.innerText + ' (' + data['jsonmodel_type'] + ')';
    }
    content.appendChild(leaf);
    recordPane.appendChild(content);
  }

  /* Search functionality */

  performResourceSearch(q) {
    q = q.replace(/[\.\/\\\?\&]/,' ');
    const url = this.apiRootPath + '/resource_search/' + q;

    this.clearResourceSearchResults();

    if (q.length >= 3) {
      show(this.resourceSearchResults);
      show(this.resourceSearchLoading);

      this.getUrl(url, (results) => {
        hide(this.resourceSearchLoading);
        const parsedResults = JSON.parse(results);
        this.updateSearchResults(parsedResults);
      });
    }
  }

  clearResourceSearchResults() {
    const oldResults = this.resourceSearchResults.querySelectorAll('.results');
    if (oldResults.length > 0) {
      oldResults.forEach((r) => {
        this.resourceSearchResults.removeChild(r);
      });
    }
  }

  updateSearchResults(results) {
    this.clearResourceSearchResults();
    show(this.resourceSearchResults);
    
    let content;
    if (!results || results.length == 0) {
      content = generateElement('div', ['results', 'no-results']);
      content.innerHTML = "No results";
    }
    else {
      content = this.searchResultsList(results);
    }

    this.resourceSearchResults.appendChild(content);
  }

  searchResultsList(results) {
    const list = generateElement('ul', 'results');
    results.forEach((r) => {
      const item = generateElement('li');
      const link = generateElement('span', 'link');
      link.setAttribute('data-uri', r.uri);
      link.innerHTML = r['title'];
      link.addEventListener('click', (e) => {
        hide(this.resourceSearch);
        show(this.resourceTree);
        const uri = e.target.getAttribute('data-uri');
        this.loadResourceTree(uri);
      });
      item.appendChild(link);
      list.appendChild(item);
    });
    return list;
  }

  /* Resource tree functionality */

  leafInnerHTML(data) {
    let html;
    let title = data['title'];

    const addDates = () => {
      if (data['dates'] && Array.isArray(data['dates']) && data['dates'][0]) {
        const date = data['dates'][0];
        let dateText;

        if (date['expression']) {
          dateText = date['expression'];
        }
        else if (date['begin'] || date['end']) {
          dateText = date['begin'] || '';
          dateText = dateText + '-'
          dateText = dateText + (date['end'] || '')
        }

        if (dateText) {
          title = title + ', ' + dateText;
        }
      }
    }

    const containerText = (container) => {
      let text;

      if (container['top_container_type']) {
        text = container['top_container_type'] + ' ' + container['top_container_indicator'];
      }
      if (container['type_2']) {
        text = text + ', ' + container['type_2'] + ' ' + container['indicator_2'];
      }
      return text;
    }

    const addContainers = () => {
      let text;

      if (data['containers'] && Array.isArray(data['containers'])) {
        const containers = [];
        data['containers'].forEach(function(c) {
          const cText = containerText(c);
          if (cText && cText.length > 0) {
            containers.push(containerText(c));
          }
        });
        if (containers.length > 0) {
          text = containers.join('; ');
        }
      }

      if (text) {
        html = html + '<br><span class="container">' + text + '</span>';
      }
    }

    addDates();
    html = '<span class="title">' + title + '</span>';
    addContainers();
    return html;
  }

  leafHasContainers(data) {
    let hasContainers = false;
    if (data['containers'] && Array.isArray(data['containers'])) {
      for (let i = 0; i < data['containers'].length; i++) {
        const c = data['containers'][i];
        if (c['top_container_type']) {
          hasContainers = true;
          break;
        }
      }
    }
    return hasContainers;
  }

  leafIsFile(data) {
    return data['level'] == 'file';
  }

  leafIsItem(data) {
    return data['level'] == 'item';
  }

  generateLeafElement(data, level) {
    console.log(data);

    const levelClass = 'level-' + level;
    const leaf = generateElement('div', [levelClass, 'tree-level', 'tree-level-leaf']);
    const html = this.leafInnerHTML(data);

    if (data['child_count'] > 0) {
      const leafLink = generateElement('span', 'link');
      leafLink.innerHTML = html;

      leafLink.addEventListener('click', (e) => {
        this.getResourceTreeLevel(data['uri']);
      });

      leaf.appendChild(leafLink);
    }
    else {
      leaf.innerHTML = html;
      if (this.leafHasContainers(data) || this.leafIsFile(data) || this.leafIsItem(data)) {
        const select = generateElement('span', 'select-record');
        const selectLink = generateElement('span', 'link');
        selectLink.setAttribute('data-uri', data['uri']);
        selectLink.innerHTML = 'Select';

        selectLink.addEventListener('click', (e) => {
          this.getArchivalObjectRecord(data['uri']);
        });

        select.appendChild(selectLink);
        leaf.appendChild(select);
      }
    }

    return leaf;
  }

  updateActiveResourceTreePath(parentUri) {
    const index = this.activeResourceTreePath.indexOf(parentUri);
    if (index > 0) {
      this.activeResourceTreePath.splice(index, this.activeResourceTreePath.length);
    }
    else if (index < 0) {
      this.activeResourceTreePath.push(parentUri);
    }
    else if (index == 0) {
      this.activeResourceTreePath = [parentUri];
    }
  }

  clearResourceTreeContent() {
    this.resourceTreeContent.innerHTML = '';
  }

  getTreeRootData(callback) {
    const params = { root_uri: this.resourceUri };
    const url = this.apiRootPath + '/tree_root_data';
    this.getUrlWithParams(url, params, callback);
  }

  getTreeNodeData(archivalObjectUri, callback) {
    const params = { root_uri: this.resourceUri, node_uri: archivalObjectUri };
    const url = this.apiRootPath + '/tree_node_data';
    this.getUrlWithParams(url, params, callback);
  }

  loadResourceTree(resourceUri) {
    this.resourceUri = resourceUri;
    this.activeResourceTreePath = [resourceUri];
    this.resourceTreeMap = {};
    this.getResourceTreeLevel();
  }

  resourceTreeUpdateInProgress() {
    const branches = document.querySelector('#resource-tree-level-content .tree-leaves');
    if (branches) {
      hide(branches);
    }
    show(this.resourceTreeLoading);
  }

  resourceTreeUpdateComplete() {
    const branches = document.querySelector('#resource-tree-level-content .tree-leaves');
    hide(this.resourceTreeLoading);
    if (branches) {
      show(branches);
    }
  }

  getResourceTreeLevel(parentUri) {
    const params = parentUri ? { parent_uri: parentUri } : {};
    const target = parentUri ? 'node' : 'root';
    parentUri = parentUri || this.resourceUri;
    let treeLevelData;

    // If tree level has already been loaded show loaded content
    if (this.resourceTreeMap[parentUri]) {
      treeLevelData = this.resourceTreeMap[parentUri];
      this.updateResourceTree(treeLevelData, parentUri);
    }
    // If tree level has not been loaded then go get it
    else {
      this.resourceTreeUpdateInProgress();

      const callback = (response) => {
        const treeLevelData = JSON.parse(response);
        this.resourceTreeMap[parentUri] = treeLevelData;
        this.updateResourceTree(treeLevelData, parentUri);
        this.resourceTreeUpdateComplete();
      }

      if (target == 'root') {
        this.getTreeRootData(callback);
      }
      else {
        this.getTreeNodeData(parentUri, callback);
      }
    }
  }

  setTreeParams(treeLevelData, parentUri) {
    const parent = (!parentUri || parentUri == this.resourceUri) ? '' : parentUri;
    const newContent = generateElement('div');
    newContent.setAttribute('id','resource-tree-level-content');

    if (!treeLevelData.children && treeLevelData['precomputed_waypoints'] && treeLevelData['precomputed_waypoints'][parent]) {
      treeLevelData.children = treeLevelData['precomputed_waypoints'][parent][0];
    }
    else if (!treeLevelData.children) {
      treeLevelData.children = [];
    }

    const params = {
      waypointsParent: parent,
      parentUri: parentUri || this.resourceUri,
      children: treeLevelData.children,
      newContent: newContent,
      treeHead: generateElement('div', 'tree-branches'),
      treeLeaves: generateElement('div', 'tree-leaves'),
      oldContent: this.resourceTreeContent.querySelector('#resource-tree-level-content')
    }

    return params;
  }

  updateResourceTree(treeLevelData, parentUri) {
    let treeLeavesData;
    let treeLevel;
    const treeParams = this.setTreeParams(treeLevelData, parentUri);
    treeLevelData['children'] = treeParams.children;
    this.resourceTreeMap[parentUri] = treeLevelData;

    if (parentUri) {
      this.updateActiveResourceTreePath(parentUri);
    }

    // Iterate through this.activeResourceTreePath to build heading and determine level
    for (let i = 0; i < this.activeResourceTreePath.length; i++) {
      const isCurrentLevel = (i == this.activeResourceTreePath.length - 1);
      const uri = this.activeResourceTreePath[i];
      const data = this.resourceTreeMap[uri];
      const levelClass = 'level-' + i;
      const heading = generateElement('div', [levelClass, 'tree-level', 'tree-level-branch']);

      if (!isCurrentLevel) {
        const levelLink = generateElement('span', 'link');
        levelLink.innerHTML = data['title'];
        levelLink.addEventListener('click', (e) => {
          this.getResourceTreeLevel(uri);
        });
        heading.appendChild(levelLink);
      }
      else {
        heading.innerHTML = data['title'];
      }

      treeParams.treeHead.appendChild(heading);

      if (isCurrentLevel) {
        treeLevel = i + 1;
        treeLeavesData = data['children'];
      }
    }

    treeParams.newContent.appendChild(treeParams.treeHead);
    treeParams.newContent.appendChild(treeParams.treeLeaves);
    this.addLeaves(treeParams.treeLeaves, treeLeavesData, treeLevel);

    if (treeParams.oldContent) {
      this.resourceTreeContent.replaceChild(treeParams.newContent, treeParams.oldContent);
    }
    else {
      this.resourceTreeContent.appendChild(treeParams.newContent);
    }
  }

  addLeaves(leavesWrapper, leavesData, level) {
    if (leavesData.length == 0) {
      const leaf = generateElement('div', ['level-1', 'tree-level', 'tree-level-leaf', 'tree-level-no-children']);
      leaf.innerHTML = "This resource contains no children"
      leavesWrapper.appendChild(leaf);
    }
    else {
      leavesData.forEach((data) => {
        const leaf = this.generateLeafElement(data, level);
        leavesWrapper.appendChild(leaf);
      });
    }
  }
}

// Export for ES6 module usage
export default ArchivesspaceBrowser;
