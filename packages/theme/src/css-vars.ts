import { darkColor, lightColor, type ColorTokens } from './tokens/color'

type Leaf = string
type Tree = { [key: string]: Leaf | Tree }

const toName = (path: string[]) => `--color-${path.join('-')}`

const flatten = (tree: Tree, path: string[] = []): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[toName([...path, key]), value]] : flatten(value, [...path, key]),
  )

const toDeclarations = (colors: ColorTokens) =>
  flatten(colors)
    .map(([name, value]) => `${name}: ${value};`)
    .join('\n')

const toVarTree = <T extends Tree>(tree: T, path: string[] = []): T =>
  Object.fromEntries(
    Object.entries(tree).map(([key, value]) => [
      key,
      typeof value === 'string'
        ? `var(${toName([...path, key])})`
        : toVarTree(value, [...path, key]),
    ]),
  ) as T

export const cssVars = {
  light: toDeclarations(lightColor),
  dark: toDeclarations(darkColor),
}

export const colorVars = toVarTree(lightColor)
