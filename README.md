# 🧮 Calculadora Booleana y Mapa de Karnaugh

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

Una aplicación web completa para el análisis y simplificación de expresiones booleanas usando mapas de Karnaugh.

## 🚀 Demo en Vivo

🔗 **[Ver Demo](https://alvarinoaeam.github.io/calculadora-booleana)**

## ✨ Características Principales

### 🎯 Funcionalidades Core
- **Parser de Expresiones**: Soporte para múltiples notaciones de operadores lógicos
- **Tabla de Verdad**: Generación automática y visualización interactiva
- **Mapas de Karnaugh**: Visualización hasta 4 variables con grupos de simplificación
- **Simplificación Automática**: Algoritmo inteligente para minimizar expresiones
- **Minterms y Maxterms**: Cálculo automático de términos canónicos
- **Interfaz Responsiva**: Adaptable a dispositivos móviles y escritorio

### 🎨 Características de UX/UI
- **Modo Oscuro/Claro**: Diseño profesional optimizado para sesiones largas
- **Ejemplos Predefinidos**: Conjunto de expresiones para demostración
- **Modal de Ayuda**: Documentación interactiva de operadores
- **Animaciones Suaves**: Feedback visual para todas las interacciones
- **Validación en Tiempo Real**: Mensajes de error informativos

## 🔧 Operadores Soportados

| Operador | Símbolo | Alternativas | Descripción |
|----------|---------|--------------|-------------|
| AND | · | * | Conjunción lógica |
| OR | + | \| | Disyunción lógica |
| NOT | ' | ~, ¬ | Negación lógica |
| XOR | ⊕ | ^, ⊻ | O exclusiva |

### Ejemplos de Expresiones
```
A·B + C'           # A AND B OR NOT C
(A+B)·(A'+C)       # (A OR B) AND (NOT A OR C)
A⊕B                # A XOR B
A+(B*C)            # A OR (B AND C)
```

## 🛠️ Tecnologías

```
Frontend Puro
├── HTML5          # Estructura semántica
├── CSS3           # Sistema de diseño moderno
├── JavaScript ES6+# Lógica sin frameworks
└── Lucide Icons   # Iconografía profesional
```

## 🚀 Instalación y Uso

### Opción 1: Uso Directo
1. Descarga los archivos del proyecto
2. Abre `index.html` en cualquier navegador moderno
3. ¡Comienza a usar la calculadora!

### Opción 2: Servidor Local
```bash
# Con Python
python -m http.server 8000

# Con Node.js
npx http-server

# Con PHP
php -S localhost:8000
```

Luego visita `http://localhost:8000`

### Opción 3: GitHub Pages
1. Fork este repositorio
2. Ve a Settings → Pages
3. Selecciona la rama `main` y la carpeta `/root`
4. Tu app estará en: `https://alvarinoaeam.github.io/calculadora-booleana`

## 📖 Guía de Uso

### 1. Ingresar Expresión
- Usa el campo de entrada principal
- Selecciona un ejemplo predefinido para comenzar
- Los operadores reconocidos se muestran en la ayuda

### 2. Generar Resultados
- Presiona "Calcular" o presiona Enter
- Se generan automáticamente:
  - ✅ Tabla de verdad completa
  - ✅ Mapa de Karnaugh visual
  - ✅ Lista de mintérminos
  - ✅ Lista de maxtérminos
  - ✅ Expresión simplificada

### 3. Explorar Resultados
- **Tabla de Verdad**: Visualiza todas las combinaciones
- **Mapa de Karnaugh**: Ve la agrupación de unos
- **Expresión Simplificada**: Copia con un click

## 🎮 Ejemplos para Probar

### Ejemplo Básico
```
Entrada: A·B + C'
Variables: A, B, C
```

### Ejemplo con Simplificación
```
Entrada: (A+B)·(A'+C)
Variables: A, B, C
Simplificado: A·C + A'·B
```

### Ejemplo XOR
```
Entrada: A⊕B
Variables: A, B
Simplificado: A·B' + A'·B
```

### Ejemplo Complejo (4 Variables)
```
Entrada: A·B·C·D + A'·B'·C'·D'
Variables: A, B, C, D
```

## 🎯 Casos de Uso

### 👨‍🎓 Estudiante de Lógica Digital
- Verificar simplificaciones manuales
- Comprender agrupación en mapas de Karnaugh
- Generar tablas de verdad para verificación

### 👨‍🏫 Educador
- Crear ejercicios y ejemplos para clases
- Verificar soluciones de estudiantes
- Generar material visual para presentaciones

### 👨‍💻 Ingeniero
- Análisis rápido de circuitos lógicos
- Verificación de simplificaciones complejas
- Documentación de procesos de diseño

## 🔍 Algoritmo de Simplificación

### 1. Creación del Mapa
- Convierte la tabla de verdad a formato Karnaugh
- Utiliza código Gray para transiciones adyacentes
- Soporta hasta 4 variables (16 celdas)

### 2. Agrupación Óptima
- Busca grupos de tamaños potencia de 2 (1, 2, 4, 8)
- Prioriza grupos más grandes
- Asegura cobertura completa

### 3. Generación de Términos
- Identifica variables constantes
- Elimina variables que cambian
- Aplica NOT para variables en 0

### 4. Expresión Final
- Combina términos con OR (+)
- Elimina redundancias

## 📁 Estructura del Proyecto

```
calculadora-booleana/
│
├── index.html           # Aplicación principal
├── styles.css          # Estilos y temas
├── script.js           # Lógica de la calculadora
├── README.md           # Documentación
└── demo.html           # Página de demostración (opcional)
```

## 🐛 Solución de Problemas

### Errores Comunes

**"Carácter inválido"**
- Usa solo letras mayúsculas (A-Z) y operadores soportados

**"Paréntesis desbalanceados"**
- Verifica que cada '(' tenga su ')'

**"Operador en posición inválida"**
- No uses operadores al inicio/fin
- No uses dos operadores consecutivos

**Mapa no se muestra**
- Máximo 4 variables soportadas
- La expresión debe tener al menos una variable

## 🎨 Personalización

### Temas
- **Modo Oscuro**: Optimizado para trabajo prolongado
- **Modo Claro**: Ideal para presentaciones

### Variables CSS
```css
:root {
    --primary-500: #007BFF;
    --success: #28A745;
    --error: #DC3545;
}
```

## 📝 Roadmap

### Próximas Funcionalidades
- [ ] Exportación a PDF de resultados
- [ ] Exportación de imágenes (PNG)
- [ ] Más operadores (NAND, NOR, XNOR)
- [ ] Conversión a circuitos lógicos
- [ ] Historial de expresiones
- [ ] Modo presentación (fullscreen)

### Mejoras Técnicas
- [ ] Algoritmo Quine-McCluskey (>4 variables)
- [ ] Web Workers para cálculos complejos
- [ ] PWA para uso offline
- [ ] Soporte para móviles mejorado

## 🤝 Contribuciones

Las contribuciones son bienvenidas:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👤 Autor

**Enrique Alvarino**
- LinkedIn: [Enrique Alvarino](https://www.linkedin.com/in/abdenago-enrique-alvarino-medina-a1882814b/)
- GitHub: [@AlvarinoAeaM](https://github.com/AlvarinoAeaM)
- Email: alvarinomedina@gmail.com

## 🙏 Agradecimientos

- Lucide Icons por los iconos
- Google Fonts por las tipografías
- La comunidad educativa en lógica digital

---

⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub!

**Última actualización**: Febrero 2026
