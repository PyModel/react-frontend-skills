---
title: Use Combobox for Searchable Selects
impact: MEDIUM
impactDescription: users type to find an option, and the listbox semantics come from the primitive
tags: comp, combobox, select, command, search
---

## Use Combobox for Searchable Selects

For a long list of options, use the `Combobox` component (`npx shadcn@latest add combobox`). It exists for Radix and for Base UI projects and replaces the hand-built `Popover` + `Command` recipe. Use `Command` for a command palette, where an item runs an action.

**Incorrect (every country in a Select without a search field):**

```tsx
function CountrySelect({ onChange }: { onChange: (code: string | null) => void }) {
  return (
    <Select onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Select a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {countries.map((country) => (
            <SelectItem key={country.code} value={country.code}>
              {country.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
```

**Correct (type to filter, one selected object):**

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

interface CountryComboboxProps {
  value: Country | null
  onChange: (country: Country | null) => void
}

function CountryCombobox({ value, onChange }: CountryComboboxProps) {
  return (
    <Combobox
      items={countries}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={(country: Country) => country.name} // Shown and searched
      itemToStringValue={(country: Country) => country.code} // Submitted when the Combobox has a name
      isItemEqualToValue={(a: Country, b: Country) => a.code === b.code} // Default: the same object
    >
      <ComboboxInput placeholder="Search countries" aria-label="Country" />
      <ComboboxContent>
        <ComboboxEmpty>No country found.</ComboboxEmpty>
        <ComboboxList>
          {(country: Country) => (
            <ComboboxItem key={country.code} value={country}>
              {country.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

Reference: [shadcn/ui Combobox](https://ui.shadcn.com/docs/components/combobox) · [Command](https://ui.shadcn.com/docs/components/command)
