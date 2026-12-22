---
title: Lift State to the Appropriate Level
impact: LOW-MEDIUM
impactDescription: siblings show the same value instead of their own copies
tags: state, lifting, props, context, composition
---

## Lift State to the Appropriate Level

When two components must agree on a value, move it to their closest common parent and pass it down. Do not lift it higher than that: every component between the state and its users then renders with each change.

**Incorrect (the details cannot see which image is selected):**

```tsx
function ProductPage({ images }: { images: ProductImage[] }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Gallery images={images} />
      <ImageDetails image={images[0]} />
    </div>
  )
}

function Gallery({ images }: { images: ProductImage[] }) {
  const [selectedId, setSelectedId] = useState(images[0]?.id)
  return <Thumbnails images={images} selectedId={selectedId} onSelect={setSelectedId} />
}
```

**Correct (the parent owns the selection):**

```tsx
function ProductPage({ images }: { images: ProductImage[] }) {
  const [selectedId, setSelectedId] = useState<string>()
  // The first image, until the user selects one and when the selected one is gone
  const selected = images.find((image) => image.id === selectedId) ?? images[0]

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Thumbnails images={images} selectedId={selected?.id} onSelect={setSelectedId} />
      <ImageDetails image={selected} />
    </div>
  )
}

function Thumbnails({ images, selectedId, onSelect }: {
  images: ProductImage[]
  selectedId: string | undefined
  onSelect: (id: string) => void
}) {
  return (
    <div className="flex gap-2">
      {images.map((image) => (
        <Button
          key={image.id}
          className="h-auto p-1"
          variant={image.id === selectedId ? "secondary" : "ghost"}
          aria-pressed={image.id === selectedId}
          onClick={() => onSelect(image.id)}
        >
          <img src={image.thumbnail} alt={image.alt} className="size-12" />
        </Button>
      ))}
    </div>
  )
}
```

If many layers only pass the props on, first pass JSX as `children`. Use a context when that is not enough.

Reference: [React - sharing state between components](https://react.dev/learn/sharing-state-between-components) · [Before you use context](https://react.dev/learn/passing-data-deeply-with-context#before-you-use-context)
