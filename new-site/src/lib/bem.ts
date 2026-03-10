/**
 * BEM (Block Element Modifier) utility for generating class names.
 * Используется для соблюдения методологии BEM в React-компонентах.
 *
 * @example
 * block('card')
 * block('card', { active: true, disabled: false })
 * element('card', 'header')
 * modifier('card__header', 'large')
 */

type Modifiers = Record<string, boolean | undefined>;

/**
 * Генерирует базовый класс блока по методологии BEM
 */
export function block(name: string, modifiers?: Modifiers): string {
  const base = name;
  if (!modifiers) return base;
  const modClasses = Object.entries(modifiers)
    .filter(([, value]) => value)
    .map(([key]) => `${name}--${key}`)
    .join(" ");
  return modClasses ? `${base} ${modClasses}` : base;
}

/**
 * Генерирует класс элемента по методологии BEM
 */
export function element(blockName: string, elementName: string): string {
  return `${blockName}__${elementName}`;
}

/**
 * Генерирует класс с модификаторами для элемента
 */
export function elementWithModifiers(
  blockName: string,
  elementName: string,
  modifiers?: Modifiers
): string {
  const elemClass = element(blockName, elementName);
  if (!modifiers) return elemClass;
  const modClasses = Object.entries(modifiers)
    .filter(([, value]) => value)
    .map(([key]) => `${elemClass}--${key}`)
    .join(" ");
  return modClasses ? `${elemClass} ${modClasses}` : elemClass;
}

/**
 * Объединяет классы, отфильтровывая undefined/null
 */
export function cn(...classes: (string | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
