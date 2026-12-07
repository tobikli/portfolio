import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
  faArrowLeft,
  faBars,
  faC,
  faChevronDown,
  faEllipsis,
  faLocationDot,
  faMoon,
  faSun,
  faVolumeHigh,
  faVolumeXmark,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import {
  faCss3Alt,
  faDocker,
  faGitAlt,
  faGithub,
  faHtml5,
  faJava,
  faJs,
  faKubernetes,
  faLinkedin,
  faMastodon,
  faPython,
  faReact,
  faReddit,
  faSwift,
  faVuejs,
} from '@fortawesome/free-brands-svg-icons'

library.add(
  faArrowLeft,
  faBars,
  faC,
  faChevronDown,
  faEllipsis,
  faLocationDot,
  faMoon,
  faSun,
  faVolumeHigh,
  faVolumeXmark,
  faXmark,
  faCss3Alt,
  faDocker,
  faGitAlt,
  faGithub,
  faHtml5,
  faJava,
  faJs,
  faKubernetes,
  faLinkedin,
  faMastodon,
  faPython,
  faReact,
  faReddit,
  faSwift,
  faVuejs,
)

const app = createApp(App)
app.component('font-awesome-icon', FontAwesomeIcon)

app.use(router)

app.mount('#app')
