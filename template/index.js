import DefaultTheme from 'vitepress/theme-without-fonts'
import Layout from './Layout.vue'
import { defineAsyncComponent } from 'vue'
import './paths.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('QaControls', defineAsyncComponent(() => import('./components/QaControls.vue')))
    app.component('ComplexityChart', defineAsyncComponent(() => import('./components/ComplexityChart.vue')))
  }
}
