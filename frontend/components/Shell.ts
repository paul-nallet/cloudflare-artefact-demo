import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import { Drawer, NavigationLinks } from 'effect/ui/kit'
import {
  ArrowLeft02Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Menu01Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from '@hugeicons/core-free-icons'

import { Banner } from './Feedback.ts'
import { ActionButton } from './Button.ts'
import { AccountMenu } from './AccountMenu.ts'
import { Icon, type IconNode } from './Icon.ts'
import type { MenuAction } from './ActionMenu.ts'
import { dialog, shell } from '../../styled-system/recipes/index.js'

export interface ShellLinkOptions {
  readonly id: string
  readonly label: string
  readonly href: string
  readonly current: boolean
  readonly icon?: IconNode | undefined
  readonly links?: ReadonlyArray<ShellLinkOptions> | undefined
}

export interface ShellGroupOptions {
  readonly id: string
  readonly title: string
  readonly hidden?: boolean | undefined
  readonly links: ReadonlyArray<ShellLinkOptions>
}

export interface CrumbOptions {
  readonly label: string
  readonly href?: string | undefined
}

export interface ShellAccountOptions<M> {
  readonly name: string
  readonly detail: string
  readonly actions: ReadonlyArray<MenuAction>
  readonly onPick: (value: string) => M | undefined
}

export interface ShellOptions<M> {
  readonly brand: { readonly title: string; readonly subtitle: string; readonly href: string }
  readonly groups: ReadonlyArray<ShellGroupOptions>
  readonly crumbs: ReadonlyArray<CrumbOptions>
  readonly narrow: boolean
  readonly collapsed: boolean
  readonly drawerOpen: boolean
  readonly onCollapse: M
  readonly onDrawer: (open: boolean) => M
  readonly onBack?: M | undefined
  readonly account: ShellAccountOptions<M>
  readonly tools?: View.Children<M> | undefined
  readonly error?: string | undefined
  readonly children: View.Children<M>
}

type NavParts<M> = Parameters<Parameters<typeof NavigationLinks<M>>[1]['view']>[0]

export const Breadcrumb = <M>(h: Html.H<M>, crumbs: ReadonlyArray<CrumbOptions>) => {
  const parts = shell()
  return h.nav
    .class(parts.breadcrumb)
    .attr('aria-label', 'Fil d’Ariane')
    .children(
      h.ol.class(parts.crumbs).children(
        crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return h.li
            .key(String(index))
            .class(parts.crumb)
            .attrs(last ? { 'aria-current': 'page' } : {})
            .children(
              index > 0 ? Icon(h, ArrowRight01Icon) : null,
              crumb.href && !last ? h.a.attr('href', crumb.href).children(crumb.label) : crumb.label,
            )
        }),
      ),
    )
}

const anchor = <M>(h: Html.H<M>, links: NavParts<M>, link: ShellLinkOptions, nested: boolean, collapsed: boolean) => {
  const parts = shell()
  return links
    .link({
      element: h.a.class(parts.item).attrs({
        href: link.href,
        ...(nested ? { 'data-sub': '' } : {}),
        ...(collapsed ? { title: link.label } : {}),
      }),
      active: link.current && !link.links?.length,
    })
    .children(link.icon ? Icon(h, link.icon) : null, h.span.class(parts.itemLabel).children(link.label))
}

const navLink = <M>(h: Html.H<M>, links: NavParts<M>, link: ShellLinkOptions, collapsed: boolean) => {
  const children = link.links ?? []
  return links
    .item(h.li.key(link.id))
    .children(
      anchor(h, links, link, false, collapsed),
      children.length
        ? links
            .list(h.ul.class(shell().sub).attr('aria-label', link.label))
            .children(
              children.map(child => links.item(h.li.key(child.id)).children(anchor(h, links, child, true, collapsed))),
            )
        : null,
    )
}

const sidebar = <M>(h: Html.H<M>, options: ShellOptions<M>, place: 'sidebar' | 'drawer') => {
  const parts = shell()
  const collapsed = place === 'sidebar' && options.collapsed
  return [
    h.div.class(parts.sidebarTop).children(
      h.a
        .class(parts.brand)
        .attr('href', options.brand.href)
        .children(
          h.span.class(parts.brandTitle).children(options.brand.title),
          h.span.class(parts.brandSub).children(options.brand.subtitle),
        ),
      place === 'drawer'
        ? ActionButton(h, {
            label: 'Fermer la navigation',
            icon: Cancel01Icon,
            iconOnly: true,
            variant: 'ghost',
            onPress: options.onDrawer(false),
          })
        : ActionButton(h, {
            label: collapsed ? 'Déplier la navigation' : 'Replier la navigation',
            icon: collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon,
            iconOnly: true,
            variant: 'ghost',
            onPress: options.onCollapse,
          }),
    ),
    NavigationLinks(h, {
      key: place + ':nav',
      props: { orientation: 'vertical' },
      view: links => {
        return links.root(h.nav.class(parts.nav).attr('aria-label', 'Navigation principale')).children(
          options.groups
            .filter(group => group.links.length)
            .map(group => {
              return h.div
                .key(group.id)
                .class(parts.group)
                .children(
                  group.hidden ? null : h.span.class(parts.groupTitle).children(group.title),
                  links
                    .list(h.ul.class(parts.list).attr('aria-label', group.title))
                    .children(group.links.map(link => navLink(h, links, link, collapsed))),
                )
            }),
        )
      },
    }),
    h.div.class(parts.sidebarFooter).children(
      AccountMenu(h, {
        key: place + ':account',
        props: { name: options.account.name, detail: options.account.detail, actions: options.account.actions },
        onEmit: { Picked: ({ value }) => options.account.onPick(value) },
      }),
    ),
  ]
}

export const Shell = <M>(h: Html.H<M>, options: ShellOptions<M>) => {
  const parts = shell()
  const tools = (options.tools ?? []).filter(Boolean)
  return h.div.class(parts.root).children(
    h.div.class(parts.frame).children(
      h.aside
        .class(parts.sidebar)
        .attrs(options.collapsed && !options.narrow ? { 'data-collapsed': '' } : {})
        .children(sidebar(h, options, 'sidebar')),
      options.narrow
        ? Drawer(h, {
            key: 'drawer',
            props: { open: options.drawerOpen, swipeDirection: 'left' },
            onEmit: {
              RequestedOpen: () => options.onDrawer(true),
              RequestedClose: () => options.onDrawer(false),
              Settled: () => undefined,
              Snapped: () => undefined,
            },
            view: d => {
              return h.div.children(
                d
                  .portal(h.div)
                  ?.children(
                    d.backdrop(h.div.class(dialog().backdrop)),
                    d
                      .popup(h.div.class(parts.drawer))
                      .children(d.title(h.h2.attr('hidden', '')).children('Navigation'), sidebar(h, options, 'drawer')),
                  ) ?? null,
              )
            },
          })
        : null,
      h.div.class(parts.main).children(
        h.header
          .class(parts.topbar)
          .attr('aria-label', 'Barre supérieure')
          .children(
            options.narrow
              ? ActionButton(h, {
                  label: 'Ouvrir la navigation',
                  icon: Menu01Icon,
                  iconOnly: true,
                  variant: 'ghost',
                  onPress: options.onDrawer(true),
                })
              : null,
            options.onBack === undefined
              ? null
              : ActionButton(h, {
                  label: 'Retour',
                  icon: ArrowLeft02Icon,
                  iconOnly: true,
                  variant: 'ghost',
                  onPress: options.onBack,
                }),
            Breadcrumb(h, options.narrow ? options.crumbs.slice(-1) : options.crumbs),
          ),
        h.div
          .class(parts.content)
          .attr('id', 'contenu')
          .attr('style', '--shell-tools: ' + String(tools.length))
          .children(
            options.error ? h.div.class(parts.notice).children(Banner(h, 'error', options.error)) : null,
            tools.length
              ? h.div.class(parts.tools).attrs({ 'role': 'group', 'aria-label': 'Outils' }).children(tools)
              : null,
            ...options.children,
          ),
      ),
    ),
  )
}
