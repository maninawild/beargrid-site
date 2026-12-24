# Powered by Bear Grid

The kit contains three layouts in light and dark versions. Each comes as SVG for websites and 4× PNG for documents or chats.

- **Inline** for a standard footer row.
- **Stacked** for a narrow footer column or an editorial layout.
- **Badge** when a visible border and its own background help identify the link.

The light variant uses dark artwork for light surfaces. The dark variant uses light artwork for dark surfaces. The inline and stacked variants have transparent backgrounds. Use SVG at its native CSS size and allow the surrounding footer to wrap on mobile.

The SVGs use the existing Bear Grid identity, with the shield and company lettering redrawn using hand-placed line and Bézier segments. The separate “Powered by” caption uses Arial or a system sans serif.

## Footer link

Upload the chosen asset with your site so it is served from your own domain. Keep a visible keyboard focus style on the link.

```html
<a href="https://beargridsolutions.com/">
  <img src="/assets/powered-by-bear-grid-badge-light.svg"
       width="198" height="44" alt="Powered by Bear Grid">
</a>
```

For inline use 184 × 44; for stacked use 132 × 64. Use preview-on-sites.png to see all three in context.
