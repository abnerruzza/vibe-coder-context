const iconProps = { 
    viewBox: '0 0 24 24', 
    width: '24', 
    height: '24', 
    fill: 'none', 
    stroke: 'currentColor', 
    strokeWidth: '2', 
    strokeLinecap: 'round' as 'round', 
    strokeLinejoin: 'round' as 'round'
};

export const ChevronRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...iconProps} {...props}><path d="m9 18 6-6-6-6"/></svg>
);

export const FileIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...iconProps} {...props}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
);

export const FolderIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...iconProps} {...props}><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
);

export const FolderOpenIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...iconProps} {...props}><path d="m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"/></svg>
);
