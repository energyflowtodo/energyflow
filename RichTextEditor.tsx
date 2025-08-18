import React, { useRef, useEffect } from 'react';

interface RichTextEditorProps {
  initialValue: string;
  onSave: (html: string) => void;
}

// Regex to find URLs that are not already inside an <a> tag.
// This is a simplified regex and might not cover all edge cases.
const urlRegex = /(?<!=["'])(https?:\/\/[^\s<>"']+)/g;

function linkifyHtml(html: string): string {
    // A temporary container to safely manipulate DOM
    const container = document.createElement('div');
    container.innerHTML = html;

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    let node;
    const nodesToProcess = [];

    while (node = walker.nextNode()) {
        // Avoid linkifying text within existing <a> tags
        if (node.parentElement?.tagName !== 'A') {
            nodesToProcess.push(node);
        }
    }

    nodesToProcess.forEach(textNode => {
        const text = textNode.textContent || '';
        if (urlRegex.test(text)) {
            const fragment = document.createDocumentFragment();
            let lastIndex = 0;
            text.replace(urlRegex, (match, url, offset) => {
                // Add text before the URL
                if (offset > lastIndex) {
                    fragment.appendChild(document.createTextNode(text.substring(lastIndex, offset)));
                }
                // Add the link
                const a = document.createElement('a');
                a.href = url;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.className = 'text-deep-focus hover:underline';
                a.appendChild(document.createTextNode(url));
                fragment.appendChild(a);
                lastIndex = offset + match.length;
                return match;
            });
             // Add any remaining text after the last URL
            if (lastIndex < text.length) {
                fragment.appendChild(document.createTextNode(text.substring(lastIndex)));
            }

            textNode.parentNode?.replaceChild(fragment, textNode);
        }
    });

    return container.innerHTML;
}


export const RichTextEditor: React.FC<RichTextEditorProps> = ({ initialValue, onSave }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  const handleBlur = () => {
    if (editorRef.current) {
      const currentHtml = editorRef.current.innerHTML;
      const linkifiedHtml = linkifyHtml(currentHtml);
      if (currentHtml !== linkifiedHtml) {
        editorRef.current.innerHTML = linkifiedHtml;
      }
      onSave(linkifiedHtml);
    }
  };

  const handleCommand = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  // prevent focus loss on button click
  const handleButtonMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
  };
  
  // Set initial content only once
  useEffect(() => {
      if(editorRef.current) {
          editorRef.current.innerHTML = initialValue;
      }
  }, []); // Run only on mount

  return (
    <div className="bg-background rounded-md border border-input">
      <div className="rich-text-editor-toolbar flex items-center gap-1 border-b border-input p-2">
        <button
          type="button"
          onMouseDown={handleButtonMouseDown}
          onClick={() => handleCommand('bold')}
          className="p-1.5 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Bold"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>
        </button>
        <button
          type="button"
          onMouseDown={handleButtonMouseDown}
          onClick={() => handleCommand('italic')}
          className="p-1.5 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Italic"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="5" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>
        </button>
        <button
          type="button"
          onMouseDown={handleButtonMouseDown}
          onClick={() => handleCommand('insertUnorderedList')}
          className="p-1.5 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Bulleted List"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning={true}
        onBlur={handleBlur}
        className="rich-text-editor-content p-2 min-h-[80px] text-sm text-card-foreground prose"
      >
      </div>
    </div>
  );
};