'use strict';

const API_URL = "https://api.jsonbin.io/v3/b/69ff2f71adc21f119a76793f/latest";
const API_HEADERS = {
	"X-Master-Key": "$2a$10$Hr9vYGDMGDKXYH7ArMXhoekd6Hq7W1KTthirtP5fqMdOUf0qSpttO"
};

const applyTypeClass = (element, type) => {
	if (type === 'folder') {
		element.classList.add('folder');
	} else if (type === 'file') {
		element.classList.add('file');
	}
};

const buildNestedList = (obj, targetElement) => {
	if (!obj || typeof obj !== 'object') return;

	const fragment = document.createDocumentFragment();

	Object.entries(obj).forEach(([key, value]) => {
		const createList = document.createElement('li');

		createList.appendChild(document.createTextNode(key));

		if (typeof value === 'object' && value !== null) {
			const nestedUl = document.createElement('ul');
			applyTypeClass(createList, value.type);
			if (value.type === 'folder') {
				createList.dataset.children = key;
			}
			createList.appendChild(nestedUl);
		}

		fragment.appendChild(createList);
	});

	targetElement.appendChild(fragment);
};

const findFolderRecursive = (obj, folderName) => {
	if (typeof obj !== 'object' || obj === null) return null;

	for (const [key, value] of Object.entries(obj)) {
		if (key === folderName) return value;
		
		const result = findFolderRecursive(value, folderName);
		if (result) return result;
	}
	return null;
};

const nestedListEventListener = (passedObject, selector) => {
	const nestedListElement = document.querySelector(selector);
	
	nestedListElement.addEventListener('click', (e) => {
		if (e.target.tagName !== 'LI') return;

		const classList = e.target.classList;

		if (!classList.contains('folder')) return;
		
		// adding toggle for already rendered folders and rendered status, so we can expand and collapse them without re-rendering
		if (classList.contains('rendered')) {
			classList.toggle('expanded');
			return;
		}

		classList.add('rendered', 'expanded');

		const folderName = e.target.dataset.children;
		const foundFolder = findFolderRecursive(passedObject, folderName);
		
		if (foundFolder?.children) {
			buildNestedList(foundFolder.children, e.target.querySelector('ul'));
		}
	});
};

(async () => {
  try {
    const { record } = await (await fetch(API_URL, { headers: API_HEADERS })).json();
	const { root } = record;
	const nestedListElement = document.querySelector('.nested-list');
	
	buildNestedList(root, nestedListElement);
	nestedListEventListener(root, '.nested-list');
  } catch (error) {
    console.error("Error:", error);
  }
})();

