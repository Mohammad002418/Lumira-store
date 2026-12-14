import { useState } from 'react';
import CategoryArt from './CategoryArt.jsx';

// Shows the product photo. If a product has no photo (image: null) or the file fails to load,
// the studio illustration of its category is shown, so a card is never blank or broken.
export default function ProductImage({ product, imgClassName, artClassName, lazy = true }) {
  const [failed, setFailed] = useState(false);
  if (!product.image || failed) {
    return (
      <div className={artClassName} role="img" aria-label={`${product.name} illustration`}>
        <CategoryArt category={product.category} />
      </div>
    );
  }
  return (
    <img
      src={product.image}
      alt={product.name}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFailed(true)}
      className={imgClassName}
    />
  );
}
