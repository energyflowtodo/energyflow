// This is a simplified version of the `cn` utility.
// In a real shadcn/ui project, you would install `clsx` and `tailwind-merge`.
// `clsx` is for conditionally joining class names.
// `tailwind-merge` is for merging Tailwind CSS classes and resolving conflicts.

type ClassValue = string | number | boolean | null | undefined;

export function cn(...inputs: ClassValue[]): string {
    const classNames: string[] = [];

    for (const input of inputs) {
        if (typeof input === 'string' && input) {
            classNames.push(input);
        }
    }
    
    // In a real scenario, tailwind-merge would resolve conflicts like 'p-2 p-4' into 'p-4'.
    // This simplified version just joins them.
    return classNames.join(' ');
}