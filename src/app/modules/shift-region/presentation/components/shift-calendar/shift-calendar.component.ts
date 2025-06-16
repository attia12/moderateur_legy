import {ChangeDetectionStrategy, Component, computed, inject, OnInit, signal} from '@angular/core';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';

import interactionPlugin from '@fullcalendar/interaction';
import {FullCalendarModule} from "@fullcalendar/angular";
import {ShiftStateService} from "../../../domain/services/shift-state.service";


import timeGridPlugin from '@fullcalendar/timegrid';






@Component({
    selector: 'app-shift-calendar',
    imports: [
        FullCalendarModule,



    ],
    templateUrl: './shift-calendar.component.html',
    standalone: true,
    styleUrl: './shift-calendar.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShiftCalendarComponent implements OnInit{
    private state = inject(ShiftStateService);



    currentView = signal('dayGridMonth');
    selectedDate = signal<Date | null>(null);

    calendarOptions: CalendarOptions = {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,listWeek'
        },
        height: 'auto',
        aspectRatio: 1.8,
        dateClick: (info) => {
            this.state.setSelectedDate(info.date);
            this.selectedDate.set(info.date);
        },
        events: this.state.allShifts().map(shift => ({
            title: shift.person,
            start: shift.date,
            backgroundColor: shift.color,
            borderColor: shift.color,
            textColor: '#ffffff',

        })),
        dayMaxEvents: 3,
        moreLinkClick: 'popover',
        eventClick: this.handleEventClick.bind(this),
        eventMouseEnter: this.handleEventHover.bind(this),
        dayCellDidMount: this.customizeDayCell.bind(this),
        eventDidMount: this.customizeEvent.bind(this),
        viewDidMount: (info) => {
            this.currentView.set(info.view.type);
        }
    };

    shiftStats = computed(() => {
        const shifts = this.state.allShifts();
        return {
            total: shifts.length,
            morning: shifts.filter(s => s.color === '#5CAC0E').length,
            evening: shifts.filter(s => s.color === '#FF680D').length,
            thisWeek: shifts.filter(s => this.isThisWeek(new Date(s.date))).length
        };
    });

    handleEventClick(info: any): void {
        console.log('Event clicked:', {
            title: info.event.title,
            date: info.event.start,

        });

        // Add visual feedback
        info.el.style.transform = 'scale(1.05)';
        setTimeout(() => {
            info.el.style.transform = 'scale(1)';
        }, 200);
    }

    handleEventHover(info: any): void {
        // Create tooltip effect
        info.el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        info.el.style.zIndex = '1000';
        info.el.style.transform = 'translateY(-2px)';
    }

    customizeDayCell(info: any): void {
        const date = info.date;
        const today = new Date();

        // Highlight today
        if (this.isSameDay(date, today)) {
            info.el.classList.add('fc-day-today-custom');
        }

        // Highlight weekends
        if (date.getDay() === 0 || date.getDay() === 6) {
            info.el.classList.add('fc-day-weekend');
        }
    }

    customizeEvent(info: any): void {
        // Add custom styling to events
        info.el.style.borderRadius = '8px';
        info.el.style.border = 'none';
        info.el.style.fontWeight = '500';
        info.el.style.fontSize = '13px';
        info.el.style.transition = 'all 0.2s ease';

        // Add hover effects
        info.el.addEventListener('mouseenter', () => {
            info.el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            info.el.style.transform = 'translateY(-2px)';
        });

        info.el.addEventListener('mouseleave', () => {
            info.el.style.boxShadow = 'none';
            info.el.style.transform = 'translateY(0)';
        });
    }

    private isSameDay(date1: Date, date2: Date): boolean {
        return date1.toDateString() === date2.toDateString();
    }

    private isThisWeek(date: Date): boolean {
        const today = new Date();
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        const endOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 6));
        return date >= startOfWeek && date <= endOfWeek;
    }

    ngOnInit(): void {
        // Initialize any additional setup
    }

}
