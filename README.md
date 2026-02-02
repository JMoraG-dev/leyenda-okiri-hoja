# La Leyenda Okiri - Hoja de Personaje

Hoja de personaje digital para el juego de rol **La Leyenda Okiri**. Aplicación web progresiva (PWA) que funciona offline.

🎲 **Juego original:** [La Leyenda Okiri](https://jose-tamayo.itch.io/la-leyenda-okiri) por José Tamayo

## ✨ Características

- 📱 **Mobile-first** — Diseñada para móvil, funciona también en PC
- 💾 **Guardado automático** — Los datos persisten en localStorage
- 📤 **Exportar/Importar** — Backup de personajes en JSON
- 🎲 **Lanzador 1D10** — Con historial de últimas tiradas
- 🌐 **Offline** — Instalable como app nativa (PWA)

## 📋 Secciones

| Pestaña | Contenido |
|---------|-----------|
| **Principal** | Datos generales, vida, poder, alineación, atributos |
| **Combate** | Localización, armaduras, armas, puntos de combate, enemigos |
| **Hechizos** | Lista de 14 hechizos con dificultad |
| **Inventario** | Mochila (12 espacios), monedas, baúl |
| **Extra** | Experiencia (140 casillas), notas |

## 📲 Instalar como App

Una vez desplegada:

**Android (Chrome):**
Menú (⋮) → "Añadir a pantalla de inicio" o "Instalar app"

**iPhone (Safari):**
Compartir (□↑) → "Añadir a pantalla de inicio"

## 📁 Estructura

```
├── index.html      # Estructura HTML
├── styles.css      # Estilos
├── app.js          # Lógica
├── sw.js           # Service Worker (offline)
├── manifest.json   # Configuración PWA
├── icon-192.png    # Icono
├── icon-512.png    # Icono grande
└── README.md
```

## 📄 Licencia

MIT License

Hoja de personaje creada para uso con [La Leyenda Okiri](https://jose-tamayo.itch.io/la-leyenda-okiri).