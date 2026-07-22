document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let elements = [];
    let selectedElementId = null;
    let dragSource = null; 
    let draggedType = null;
    let offsetX = 0;
    let offsetY = 0;
    let elementCounter = 0;
    
    // Drawing State
    let isDrawingMode = false;
    let isDrawing = false;
    let ctx = null;

    // --- DOM Elements ---
    const canvas = document.getElementById('canvas');
    const toolItems = document.querySelectorAll('.tool-item');
    const clearBtn = document.getElementById('clear-btn');
    const exportBtn = document.getElementById('export-btn');
    const exportModal = document.getElementById('export-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const drawingLayer = document.getElementById('drawing-layer');
    const pencilTool = document.getElementById('pencil-tool');
    const canvasContainer = document.querySelector('.canvas-container');
    
    // Initialize Canvas Context
    function resizeCanvas() {
        if(drawingLayer) {
            drawingLayer.width = canvasContainer.clientWidth;
            drawingLayer.height = canvasContainer.clientHeight;
        }
    }
    
    if (drawingLayer) {
        ctx = drawingLayer.getContext('2d');
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        window.addEventListener('resize', resizeCanvas);
        // Call once after a slight delay to ensure layout is done
        setTimeout(resizeCanvas, 100);
    }
    
    const propPanel = {
        noSelection: document.querySelector('.no-selection-msg'),
        form: document.querySelector('.properties-form'),
        text: document.getElementById('prop-text'),
        width: document.getElementById('prop-width'),
        height: document.getElementById('prop-height'),
        x: document.getElementById('prop-x'),
        y: document.getElementById('prop-y'),
        margin: document.getElementById('prop-margin'),
        padding: document.getElementById('prop-padding'),
        display: document.getElementById('prop-display'),
        bgColor: document.getElementById('prop-bg-color'),
        color: document.getElementById('prop-color'),
        fontSize: document.getElementById('prop-font-size'),
        borderRadius: document.getElementById('prop-border-radius'),
        srcGroup: document.getElementById('prop-src-group'),
        srcLabel: document.getElementById('prop-src-label'),
        src: document.getElementById('prop-src'),
        deleteBtn: document.getElementById('delete-btn')
    };

    const eduHelper = {
        panel: document.getElementById('edu-helper'),
        tag: document.getElementById('edu-tag'),
        desc: document.getElementById('edu-desc')
    };

    // --- Educational Content ---
    const eduDescriptions = {
        // Layout
        'div': 'The &lt;div&gt; tag defines a generic container. It is the most common element used for layout and grouping.',
        'section': 'The &lt;section&gt; tag defines a standalone section of a document, like a chapter or a distinct part of a webpage.',
        'article': 'The &lt;article&gt; tag specifies independent, self-contained content, like a blog post or news story.',
        'header': 'The &lt;header&gt; tag represents introductory content or navigational links for a page or section.',
        'footer': 'The &lt;footer&gt; tag defines a footer for a document or section, often containing copyright or links.',
        'nav': 'The &lt;nav&gt; tag defines a set of navigation links.',
        'span': 'The &lt;span&gt; tag is an inline container used to mark up a part of a text, or a part of a document.',
        
        // Typography
        'h1': 'The &lt;h1&gt; tag defines the most important heading on the page. You should usually only have one per page.',
        'h2': 'The &lt;h2&gt; tag defines a second-level heading.',
        'h3': 'The &lt;h3&gt; tag defines a third-level heading.',
        'p': 'The &lt;p&gt; tag defines a paragraph of text.',
        'blockquote': 'The &lt;blockquote&gt; tag specifies a section that is quoted from another source.',
        'ul': 'The &lt;ul&gt; tag defines an unordered (bulleted) list.',
        'li': 'The &lt;li&gt; tag is used to define a list item inside a &lt;ul&gt; or &lt;ol&gt;.',
        
        // Forms
        'form': 'The &lt;form&gt; tag is used to create an HTML form for user input.',
        'input': 'The &lt;input&gt; tag specifies an input field where the user can enter data.',
        'textarea': 'The &lt;textarea&gt; tag defines a multi-line text input control.',
        'button': 'The &lt;button&gt; tag defines a clickable button.',
        'select': 'The &lt;select&gt; tag is used to create a drop-down list.',
        'label': 'The &lt;label&gt; tag defines a label for a form element, improving accessibility.',
        
        // Media
        'img': 'The &lt;img&gt; tag is used to embed an image. It requires a src attribute.',
        'video': 'The &lt;video&gt; tag is used to embed video content.',
        'a': 'The &lt;a&gt; tag defines a hyperlink to link to another page or resource.'
    };

    // --- Drag from Palette ---
    toolItems.forEach(item => {
        if(item.id === 'pencil-tool') return; // Skip pencil
        item.addEventListener('dragstart', (e) => {
            dragSource = 'palette';
            draggedType = item.dataset.type;
            e.dataTransfer.setData('text/plain', 'palette');
            e.dataTransfer.effectAllowed = 'copy';
        });
    });

    // --- Pencil Tool Toggle ---
    if (pencilTool) {
        pencilTool.addEventListener('click', () => {
            isDrawingMode = !isDrawingMode;
            if (isDrawingMode) {
                pencilTool.style.backgroundColor = '#4f46e5';
                pencilTool.style.color = '#fff';
                drawingLayer.classList.add('drawing-active');
            } else {
                pencilTool.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
                pencilTool.style.color = 'var(--text-secondary)';
                drawingLayer.classList.remove('drawing-active');
            }
        });
    }

    // --- Drawing Logic ---
    if (drawingLayer) {
        drawingLayer.addEventListener('mousedown', (e) => {
            if (!isDrawingMode) return;
            isDrawing = true;
            ctx.beginPath();
            const rect = drawingLayer.getBoundingClientRect();
            ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        });

        drawingLayer.addEventListener('mousemove', (e) => {
            if (!isDrawing || !isDrawingMode) return;
            const rect = drawingLayer.getBoundingClientRect();
            ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
            ctx.stroke();
        });

        drawingLayer.addEventListener('mouseup', () => {
            isDrawing = false;
        });
        
        drawingLayer.addEventListener('mouseleave', () => {
            isDrawing = false;
        });
    }

    // --- Canvas Drag & Drop ---
    canvasContainer.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = dragSource === 'palette' ? 'copy' : 'move';
    });

    canvasContainer.addEventListener('drop', (e) => {
        e.preventDefault();
        const canvasRect = canvasContainer.getBoundingClientRect();
        
        let x = e.clientX - canvasRect.left;
        let y = e.clientY - canvasRect.top;

        // Adjust for scrolling inside canvasContainer
        x += canvasContainer.scrollLeft;
        y += canvasContainer.scrollTop;

        if (dragSource === 'palette') {
            createElementOnCanvas(draggedType, x, y);
        } else {
            const el = document.getElementById(dragSource);
            if (el) {
                x = x - offsetX;
                y = y - offsetY;
                
                el.style.left = `${x}px`;
                el.style.top = `${y}px`;
                
                const elState = elements.find(item => item.id === dragSource);
                if (elState) {
                    elState.style.left = `${x}px`;
                    elState.style.top = `${y}px`;
                }
                
                if (selectedElementId === dragSource) {
                    updatePropertiesPanel();
                }
            }
        }
        dragSource = null;
    });

    // --- Element Creation ---
    function createElementOnCanvas(type, x, y) {
        elementCounter++;
        const id = `el-${elementCounter}`;
        const el = document.createElement(type);
        el.id = id;
        el.className = 'canvas-element';
        
        const state = {
            id: id,
            type: type,
            text: '',
            style: {
                position: 'absolute',
                left: `${x}px`,
                top: `${y}px`,
                width: '',
                height: '',
                margin: '0px',
                padding: '0px',
                display: 'block',
                backgroundColor: '',
                color: '#f0f0f5',
                fontSize: '16px',
                borderRadius: '0px'
            },
            attributes: {}
        };

        // Default configurations based on tag
        if (['div', 'section', 'article', 'header', 'footer', 'nav', 'form'].includes(type)) {
            state.style.width = '200px';
            state.style.height = '100px';
            state.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
            state.style.border = '1px dashed #6366f1';
            state.text = `<${type}>`;
        } else if (['h1', 'h2', 'h3'].includes(type)) {
            state.text = `Heading (${type})`;
            state.style.fontSize = type === 'h1' ? '32px' : type === 'h2' ? '24px' : '18px';
            state.style.fontWeight = 'bold';
        } else if (type === 'p') {
            state.text = 'This is a paragraph of text.';
        } else if (type === 'span') {
            state.text = 'Inline span text';
            state.style.display = 'inline';
        } else if (type === 'blockquote') {
            state.text = '"This is a blockquote."';
            state.style.borderLeft = '4px solid #6366f1';
            state.style.paddingLeft = '10px';
            state.style.color = '#a0a0b0';
        } else if (type === 'ul') {
            state.text = 'List Item 1\\nList Item 2'; // Simulate content for now
        } else if (type === 'li') {
            state.text = 'List Item';
        } else if (type === 'button') {
            state.text = 'Button';
            state.style.padding = '8px 16px';
            state.style.backgroundColor = '#4f46e5';
            state.style.border = 'none';
            state.style.borderRadius = '4px';
            state.style.cursor = 'pointer';
        } else if (type === 'input') {
            state.style.padding = '8px';
            state.style.border = '1px solid #3f3f4e';
            state.style.borderRadius = '4px';
            state.style.backgroundColor = '#2b2b36';
            state.attributes.placeholder = 'Input field';
        } else if (type === 'textarea') {
            state.style.padding = '8px';
            state.style.width = '150px';
            state.style.height = '80px';
            state.style.backgroundColor = '#2b2b36';
            state.style.color = '#fff';
            state.text = '';
        } else if (type === 'select') {
            state.text = 'Option 1'; // Simulated
            state.style.padding = '8px';
            state.style.backgroundColor = '#2b2b36';
            state.style.color = '#fff';
        } else if (type === 'label') {
            state.text = 'Label Text';
            state.style.display = 'inline';
        } else if (type === 'a') {
            state.text = 'Link Text';
            state.style.color = '#6366f1';
            state.style.textDecoration = 'underline';
            state.style.cursor = 'pointer';
            state.style.display = 'inline';
            state.attributes.href = '#';
        } else if (type === 'img') {
            state.style.width = '100px';
            state.style.height = '100px';
            state.style.backgroundColor = '#3f3f4e'; 
            state.attributes.src = '';
        } else if (type === 'video') {
            state.style.width = '200px';
            state.style.height = '120px';
            state.style.backgroundColor = '#000';
            state.attributes.src = '';
        }

        elements.push(state);
        applyStateToElement(el, state);
        
        el.draggable = true;
        el.addEventListener('dragstart', (e) => {
            dragSource = id;
            e.dataTransfer.setData('text/plain', id);
            e.dataTransfer.effectAllowed = 'move';
            
            const rect = el.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
        });

        el.addEventListener('mousedown', (e) => {
            if(isDrawingMode) return;
            e.stopPropagation();
            selectElement(id);
        });

        // Fix: Allow input typing by preventing drag if it's an input/textarea
        if (type === 'input' || type === 'textarea') {
            el.addEventListener('mousedown', (e) => {
                e.stopPropagation(); // prevent canvas deselect
                selectElement(id);
            });
            // Still allow dragging from edges by not fully preventing default everywhere,
            // but for simplicity, users should rely on properties panel for these.
        }

        canvas.appendChild(el);
        selectElement(id);
    }

    // --- State Application ---
    function applyStateToElement(el, state) {
        if (state.type === 'input' || state.type === 'textarea') {
            el.placeholder = state.attributes.placeholder || '';
            el.value = state.text || '';
        } else if (state.text !== undefined && state.type !== 'ul' && state.type !== 'select') {
            el.innerText = state.text;
        } else if (state.type === 'ul') {
            // Fake rendering for ul
            el.innerHTML = state.text.split('\\n').map(t => `<li>${t}</li>`).join('');
        } else if (state.type === 'select') {
             el.innerHTML = `<option>${state.text}</option>`;
        }
        
        if (state.type === 'img' || state.type === 'video') {
            el.src = state.attributes.src || '';
        }
        
        if (state.type === 'a') {
            el.href = state.attributes.href || '#';
        }
        
        Object.assign(el.style, state.style);
    }

    // --- Selection ---
    canvasContainer.addEventListener('mousedown', () => {
        selectElement(null); 
    });

    function selectElement(id) {
        if (selectedElementId) {
            const prev = document.getElementById(selectedElementId);
            if (prev) prev.classList.remove('selected');
        }

        selectedElementId = id;

        if (id) {
            const current = document.getElementById(id);
            if (current) current.classList.add('selected');
            
            const state = elements.find(item => item.id === id);
            if (state) {
                eduHelper.tag.textContent = `<${state.type}>`;
                eduHelper.desc.innerHTML = eduDescriptions[state.type] || 'A structural or semantic HTML element.';
                eduHelper.panel.style.display = 'block';
            }
            
            propPanel.noSelection.style.display = 'none';
            propPanel.form.style.display = 'block';
            updatePropertiesPanel();
        } else {
            eduHelper.panel.style.display = 'none';
            propPanel.noSelection.style.display = 'block';
            propPanel.form.style.display = 'none';
        }
    }

    // --- Properties Panel Binding ---
    function updatePropertiesPanel() {
        if (!selectedElementId) return;
        const state = elements.find(item => item.id === selectedElementId);
        if (!state) return;

        propPanel.text.value = state.text || '';
        propPanel.width.value = state.style.width || '';
        propPanel.height.value = state.style.height || '';
        propPanel.x.value = parseInt(state.style.left) || 0;
        propPanel.y.value = parseInt(state.style.top) || 0;
        
        propPanel.margin.value = state.style.margin || '';
        propPanel.padding.value = state.style.padding || '';
        propPanel.display.value = state.style.display || 'block';

        propPanel.bgColor.value = rgbToHex(state.style.backgroundColor) || '#ffffff';
        propPanel.color.value = rgbToHex(state.style.color) || '#000000';
        
        propPanel.fontSize.value = state.style.fontSize || '';
        propPanel.borderRadius.value = state.style.borderRadius || '';

        if (['img', 'video', 'a'].includes(state.type)) {
            propPanel.srcGroup.style.display = 'block';
            propPanel.srcLabel.textContent = state.type === 'a' ? 'Link URL (href)' : 'Source URL (src)';
            propPanel.src.value = state.attributes[state.type === 'a' ? 'href' : 'src'] || '';
        } else {
            propPanel.srcGroup.style.display = 'none';
        }
    }

    function updateSelectedElementStyle(propName, value, isStyle = true) {
        if (!selectedElementId) return;
        const state = elements.find(item => item.id === selectedElementId);
        const el = document.getElementById(selectedElementId);
        if (!state || !el) return;

        if (isStyle) {
            state.style[propName] = value;
        } else if (propName === 'text') {
            state.text = value;
        } else if (propName === 'src' || propName === 'href') {
            state.attributes[propName] = value;
        }
        
        applyStateToElement(el, state);
    }

    // Event Listeners for Props
    propPanel.text.addEventListener('input', (e) => updateSelectedElementStyle('text', e.target.value, false));
    propPanel.width.addEventListener('input', (e) => updateSelectedElementStyle('width', e.target.value));
    propPanel.height.addEventListener('input', (e) => updateSelectedElementStyle('height', e.target.value));
    propPanel.x.addEventListener('input', (e) => updateSelectedElementStyle('left', `${e.target.value}px`));
    propPanel.y.addEventListener('input', (e) => updateSelectedElementStyle('top', `${e.target.value}px`));
    
    propPanel.margin.addEventListener('input', (e) => updateSelectedElementStyle('margin', e.target.value));
    propPanel.padding.addEventListener('input', (e) => updateSelectedElementStyle('padding', e.target.value));
    propPanel.display.addEventListener('change', (e) => updateSelectedElementStyle('display', e.target.value));
    
    propPanel.bgColor.addEventListener('input', (e) => updateSelectedElementStyle('backgroundColor', e.target.value));
    propPanel.color.addEventListener('input', (e) => updateSelectedElementStyle('color', e.target.value));
    propPanel.fontSize.addEventListener('input', (e) => updateSelectedElementStyle('fontSize', e.target.value));
    propPanel.borderRadius.addEventListener('input', (e) => updateSelectedElementStyle('borderRadius', e.target.value));
    
    propPanel.src.addEventListener('input', (e) => {
        const state = elements.find(item => item.id === selectedElementId);
        if (state) {
            const attr = state.type === 'a' ? 'href' : 'src';
            updateSelectedElementStyle(attr, e.target.value, false);
        }
    });

    propPanel.deleteBtn.addEventListener('click', () => {
        if (!selectedElementId) return;
        const el = document.getElementById(selectedElementId);
        if (el) {
            canvas.removeChild(el);
            elements = elements.filter(item => item.id !== selectedElementId);
            selectElement(null);
        }
    });

    // --- Actions ---
    clearBtn.addEventListener('click', () => {
        canvas.innerHTML = '';
        elements = [];
        selectElement(null);
        if (ctx && drawingLayer) {
            ctx.clearRect(0, 0, drawingLayer.width, drawingLayer.height);
        }
    });

    exportBtn.addEventListener('click', () => {
        let htmlStr = '';
        let cssStr = '';

        elements.forEach((state, index) => {
            const className = `element-${index + 1}`;
            
            let content = state.text || '';
            if (state.type === 'ul') {
                content = '\\n  ' + state.text.split('\\n').map(t => `<li>${t}</li>`).join('\\n  ') + '\\n';
            } else if (state.type === 'select') {
                content = `\\n  <option>${state.text}</option>\\n`;
            }

            let attrStr = `class="${className}"`;
            
            if (['img', 'video'].includes(state.type)) {
                attrStr += ` src="${state.attributes.src || ''}"`;
                if(state.type === 'img') attrStr += ' alt=""';
                if(state.type === 'video') attrStr += ' controls';
                htmlStr += `<${state.type} ${attrStr}>\n`;
            } else if (['input', 'textarea'].includes(state.type)) {
                attrStr += ` placeholder="${state.attributes.placeholder || ''}"`;
                if(state.type === 'input') attrStr += ` value="${content}"`;
                htmlStr += `<${state.type} ${attrStr}>${state.type === 'textarea' ? content + '</textarea>' : ''}\n`;
            } else if (state.type === 'a') {
                attrStr += ` href="${state.attributes.href || '#'}"`;
                htmlStr += `<${state.type} ${attrStr}>${content}</${state.type}>\n`;
            } else {
                htmlStr += `<${state.type} ${attrStr}>${content}</${state.type}>\n`;
            }

            cssStr += `.${className} {\n`;
            for (const [key, value] of Object.entries(state.style)) {
                if (value) {
                    const cssKey = key.replace(/([A-Z])/g, "-$1").toLowerCase();
                    cssStr += `  ${cssKey}: ${value};\n`;
                }
            }
            cssStr += `}\n\n`;
        });

        document.getElementById('export-html').textContent = htmlStr || '<!-- No elements -->';
        document.getElementById('export-css').textContent = cssStr || '/* No styles */';
        exportModal.classList.add('active');
    });

    closeModalBtn.addEventListener('click', () => {
        exportModal.classList.remove('active');
    });

    function rgbToHex(rgb) {
        if (!rgb) return null;
        if (rgb.startsWith('#')) return rgb;
        if (rgb.startsWith('rgba')) {
            // simple fallback for rgba to hex for color pickers
            return '#ffffff';
        }
        const result = rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
        if (!result) return null;
        return "#" +
            ("0" + parseInt(result[1], 10).toString(16)).slice(-2) +
            ("0" + parseInt(result[2], 10).toString(16)).slice(-2) +
            ("0" + parseInt(result[3], 10).toString(16)).slice(-2);
    }
});
