import { EventCollector } from './EventCollector'
import type { TrackingEvent } from '../types'

export class InteractionCollector extends EventCollector {
  private handleClick: (event: MouseEvent) => void
  private handleSubmit: (event: Event) => void
  
  constructor(private onEvent: (event: TrackingEvent) => void) {
    super()
    
    this.handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const eventName = target.getAttribute('data-track-event') || 'click'
      const eventData = this.collect({
        eventName,
        eventCategory: 'interaction',
        properties: [
          { key: 'element_tag', value: target.tagName },
          { key: 'element_id', value: target.id || '' },
          { key: 'element_class', value: target.className || '' },
          { key: 'element_text', value: target.textContent?.substring(0, 100) || '' }
        ]
      })
      onEvent(eventData)
    }
    
    this.handleSubmit = (e: Event) => {
      const target = e.target as HTMLFormElement
      const eventData = this.collect({
        eventName: 'form_submit',
        eventCategory: 'interaction',
        properties: [
          { key: 'form_id', value: target.id || '' },
          { key: 'form_action', value: target.action || '' }
        ]
      })
      onEvent(eventData)
    }
  }
  
  start(): void {
    document.addEventListener('click', this.handleClick)
    document.addEventListener('submit', this.handleSubmit)
  }
  
  stop(): void {
    document.removeEventListener('click', this.handleClick)
    document.removeEventListener('submit', this.handleSubmit)
  }
}
