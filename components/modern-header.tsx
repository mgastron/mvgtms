"use client"

import {
  Truck,
  Users,
  DollarSign,
  Route,
  Upload,
  Printer,
  FileCheck,
  Menu,
  X,
  Layers,
  FileBarChart,
  LayoutDashboard,
  Settings,
  Briefcase,
  Store,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { UserProfile } from "@/components/user-profile"
import { montserrat } from "@/lib/fonts"
import { getApiBaseUrl } from "@/lib/api-config"
import { getLocalTenantBranding, loadTenantBranding, type TenantBranding } from "@/lib/tenant"
import { BrandLockup } from "@/components/brand-lockup"


const allMenuItems = [
  {
    icon: Truck,
    label: "Pedidos",
    hasSubmenu: true,
    submenu: [
      { icon: Truck, label: "Pedidos", path: "/pedidos" },
      { icon: Upload, label: "Cargar pedidos", path: "/pedidos/cargar" },
      { icon: Printer, label: "Reimpresión de etiquetas", path: "/pedidos/reimpresion-etiquetas" },
    ],
  },
  {
    icon: Settings,
    label: "Configuración",
    hasSubmenu: true,
    submenu: [
      { icon: Users, label: "Usuarios", path: "/configuracion/usuarios" },
      { icon: Layers, label: "Grupos", path: "/configuracion/grupos" },
      { icon: Store, label: "Vendedores", path: "/configuracion/vendedores" },
    ],
  },
  {
    icon: Briefcase,
    label: "Administración",
    hasSubmenu: true,
    submenu: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/administracion/dashboard" },
      { icon: FileBarChart, label: "Informes", path: "/administracion/informes" },
      { icon: DollarSign, label: "Tarifa", path: "/administracion/tarifa" },
    ],
  },
  {
    icon: Route,
    label: "Repartidores",
    hasSubmenu: true,
    submenu: [
      { icon: Route, label: "Ubicación", path: "/repartidores/ubicacion" },
      { icon: FileCheck, label: "Cierre", path: "/repartidores/cierre" },
    ],
  },
]

export function ModernHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userProfile, setUserProfile] = useState<string | null>(null)
  const [tenant, setTenant] = useState<TenantBranding>(getLocalTenantBranding())

  useEffect(() => {
    const profile = sessionStorage.getItem("userProfile")
    setUserProfile(profile)
    loadTenantBranding(getApiBaseUrl()).then(setTenant)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileMenuOpen])

  const coordinadorOcultarSubmenuLabels = ["Tarifa"]

  const getFilteredMenuItems = () => {
    if (userProfile === "Chofer") return allMenuItems.filter((item) => item.label !== "Repartidores")
    // Vendedor (perfil Cliente): solo Pedidos — sin Configuración / Administración / Repartidores
    if (userProfile === "Cliente") {
      return allMenuItems.filter((item) => item.label === "Pedidos")
    }
    if (userProfile === "Coordinador") {
      return allMenuItems.map((item) => {
        if (!item.hasSubmenu || !item.submenu) return item
        return {
          ...item,
          submenu: item.submenu.filter((sub) => !coordinadorOcultarSubmenuLabels.includes(sub.label)),
        }
      })
    }
    return allMenuItems
  }

  const menuItems = getFilteredMenuItems()
  // Si solo hay una sección (ej. vendedor → Pedidos), no mostrar el ítem suelto en la barra azul
  const showMainNav = userProfile !== "Chofer" && menuItems.length > 1

  const getActiveItem = () => {
    if (pathname?.includes("/configuracion/usuarios")) return "Usuarios"
    if (pathname?.includes("/configuracion/grupos")) return "Grupos"
    if (pathname?.includes("/administracion/dashboard")) return "Dashboard"
    if (pathname?.includes("/administracion/informes")) return "Informes"
    if (pathname?.includes("/administracion/tarifa")) return "Tarifa"
    if (pathname?.includes("/configuracion/vendedores")) return "Vendedores"
    if (pathname?.includes("/pedidos/reimpresion-etiquetas")) return "Reimpresión de etiquetas"
    if (pathname?.includes("/pedidos/cargar") || pathname?.includes("/subir-individual") || pathname?.includes("/subir-envio") || pathname?.includes("/subir-flex-manual")) {
      return "Cargar pedidos"
    }
    if (pathname?.includes("/pedidos")) return "Pedidos"
    if (pathname?.includes("/repartidores/ubicacion")) return "Ubicación"
    if (pathname?.includes("/repartidores/cierre")) return "Cierre"
    return null
  }

  const getActiveMainItem = () => {
    if (pathname?.startsWith("/utilidades")) return null
    if (pathname?.includes("/administracion/estado-ordenes")) return null
    if (pathname?.includes("/pedidos") || pathname?.includes("/reimprimir-noflex") || pathname?.includes("/subir")) return "Pedidos"
    if (
      pathname?.includes("/configuracion/usuarios") ||
      pathname?.includes("/configuracion/grupos") ||
      pathname?.includes("/configuracion/vendedores")
    ) {
      return "Configuración"
    }
    if (
      pathname?.includes("/administracion/dashboard") ||
      pathname?.includes("/administracion/informes") ||
      pathname?.includes("/administracion/tarifa")
    ) {
      return "Administración"
    }
    if (pathname?.includes("/repartidores")) return "Repartidores"
    return null
  }

  const activeItem = getActiveItem()
  const activeMainItem = getActiveMainItem()
  const activeMainMenu = menuItems.find((item) => item.label === activeMainItem)

  const handleMainNavClick = (item: (typeof allMenuItems)[number]) => {
    const firstPath = item.submenu?.[0]?.path
    if (firstPath) router.push(firstPath)
    setMobileMenuOpen(false)
  }

  const handleSubmenuClick = (path: string) => {
    router.push(path)
    setMobileMenuOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#f7f8fc]">
        <div className={`mx-auto w-full max-w-[1700px] px-3 pt-3 ${montserrat.className}`}>
          <div className="flex h-[60px] items-center justify-between rounded-2xl bg-[#1459e9] px-4 md:h-[72px] md:px-6">
            <button onClick={() => router.push("/pedidos")} className="hover:opacity-90 transition-opacity">
              <BrandLockup tenant={tenant} variant="header" />
            </button>

            {showMainNav && (
              <nav className="hidden md:flex items-center gap-3">
                {menuItems.map((item) => {
                  const isActive = item.hasSubmenu ? activeMainItem === item.label : activeItem === item.label
                  return (
                    <button
                      key={item.label}
                      onClick={() => handleMainNavClick(item)}
                      className={cn(
                        "rounded-lg px-5 py-2 text-[17px] transition-colors",
                        isActive ? "font-semibold text-white" : "font-medium text-white/75 hover:text-white"
                      )}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </nav>
            )}

            <div className="flex items-center gap-4">
              <div className={cn(userProfile === "Chofer" ? "block" : "hidden md:block")}>
                <UserProfile variant="headerBlue" />
              </div>

              {userProfile !== "Chofer" && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
              )}
            </div>
          </div>

          {userProfile !== "Chofer" && activeMainMenu?.hasSubmenu && !mobileMenuOpen && (
            <div className="mt-3 rounded-full border border-[#e6eaf4] bg-white px-2 py-1.5 shadow-sm">
              <div className="flex w-full max-w-full items-center gap-1 overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] md:overflow-visible md:justify-between">
                {activeMainMenu.submenu?.map((subItem) => {
                  const isSubActive = activeItem === subItem.label
                  return (
                    <button
                      key={subItem.label}
                      onClick={() => handleSubmenuClick(subItem.path)}
                      className={cn(
                        "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-center text-[14px] transition-colors md:min-w-0 md:flex-1 md:text-[15px]",
                        isSubActive
                          ? "bg-[#dbeafe] font-semibold text-[#1459e9]"
                          : "font-medium text-[#5d6578] hover:bg-[#eff6ff] hover:text-[#1459e9]"
                      )}
                    >
                      {subItem.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[45] flex flex-col bg-white md:hidden"
          style={{ paddingTop: "max(5.5rem, calc(5.5rem + env(safe-area-inset-top, 0px)))" }}
        >
          <div className="shrink-0 border-b border-[#e6eaf4] px-4 pb-3 pt-2">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8890a8]">Tu cuenta</p>
            <UserProfile variant="drawer" />
          </div>

          <nav
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3"
            style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom, 0px))" }}
            aria-label="Menú principal"
          >
            <div className="space-y-2">
              {menuItems.map((item) => (
                <div key={item.label} className="rounded-xl border border-[#e6eaf4] p-3">
                  <button
                    type="button"
                    onClick={() => handleMainNavClick(item)}
                    className={cn(
                      "w-full text-left text-sm font-semibold",
                      activeMainItem === item.label ? "text-[#1459e9]" : "text-[#1f2433]"
                    )}
                  >
                    {item.label}
                  </button>
                  {item.hasSubmenu && item.submenu && (
                    <div className="mt-2 space-y-1">
                      {item.submenu.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => handleSubmenuClick(sub.path)}
                          className={cn(
                            "w-full rounded-lg px-3 py-2.5 text-left text-sm",
                            activeItem === sub.label
                              ? "bg-[#dbeafe] font-semibold text-[#1459e9]"
                              : "text-[#5d6578] hover:bg-[#eff6ff]"
                          )}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
