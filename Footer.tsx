import React from 'react';

interface FooterProps {
  quote?: string;
  author?: string;
}

export const Footer: React.FC<FooterProps> = React.memo(({ quote, author }) => {
  return (
    <footer className="text-center py-8 px-4 mt-8 border-t border-border relative">
      {quote && (
          <figure>
            <blockquote className="text-lg italic text-muted-foreground">
              “{quote}”
            </blockquote>
            {author && (
                <figcaption className="mt-2 text-sm text-muted-foreground/80">
                    — {author}
                </figcaption>
            )}
          </figure>
      )}
    </footer>
  );
});