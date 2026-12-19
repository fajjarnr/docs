/**
 * Wrap Markdown tables in a labelled, keyboard-reachable horizontal scroll
 * region. The wrapper is a real region rather than an unlabelled overflow box,
 * so keyboard users can scroll wide tables without a pointer.
 */
export default function rehypeTableWrapper() {
  return (tree) => {
    const wrap = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: {
              className: ['table-wrapper'],
              role: 'region',
              tabIndex: 0,
              'aria-label': 'Table, scrollable horizontally',
            },
            children: [child],
          };
        }
        wrap(child);
        return child;
      });
    };
    wrap(tree);
  };
}
