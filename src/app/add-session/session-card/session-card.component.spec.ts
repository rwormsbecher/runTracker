import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { SessionCardComponent } from './session-card.component';
import { RunningSession } from '../../models/running-session.model';

describe('SessionCardComponent', () => {
  let component: SessionCardComponent;
  let fixture: ComponentFixture<SessionCardComponent>;

  const createTestSession = (overrides?: Partial<RunningSession>): RunningSession => ({
    id: 'test-id-1',
    distance: 5.0,
    minutes: 30,
    seconds: 0,
    feeling: 'Good',
    date: '2024-01-15',
    createdAt: Date.now(),
    ...overrides
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SessionCardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have required session input signal', () => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      expect(component.session).toBeDefined();
      expect(component.session()).toEqual(testSession);
    });

    it('should have deleteClicked output signal', () => {
      expect(component.deleteClicked).toBeDefined();
    });
  });

  describe('formatTime Method', () => {
    beforeEach(() => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
    });

    it('should format normal time values correctly', () => {
      const result = component.formatTime(30, 45);
      expect(result).toBe('30:45');
    });

    it('should pad single-digit minutes with leading zero', () => {
      const result = component.formatTime(5, 30);
      expect(result).toBe('05:30');
    });

    it('should pad single-digit seconds with leading zero', () => {
      const result = component.formatTime(30, 3);
      expect(result).toBe('30:03');
    });

    it('should pad both single-digit minutes and seconds', () => {
      const result = component.formatTime(5, 3);
      expect(result).toBe('05:03');
    });

    it('should format zero values correctly', () => {
      const result = component.formatTime(0, 0);
      expect(result).toBe('00:00');
    });

    it('should format large minute values correctly', () => {
      const result = component.formatTime(120, 59);
      expect(result).toBe('120:59');
    });

    it('should format large second values correctly', () => {
      const result = component.formatTime(60, 59);
      expect(result).toBe('60:59');
    });
  });

  describe('formatDate Method', () => {
    beforeEach(() => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
    });

    it('should format standard date string correctly', () => {
      const result = component.formatDate('2024-01-15');
      expect(result).toBe('Jan 15, 2024');
    });

    it('should format different months correctly', () => {
      expect(component.formatDate('2024-02-15')).toBe('Feb 15, 2024');
      expect(component.formatDate('2024-03-15')).toBe('Mar 15, 2024');
      expect(component.formatDate('2024-12-15')).toBe('Dec 15, 2024');
    });

    it('should format single-digit days correctly', () => {
      const result = component.formatDate('2024-01-05');
      expect(result).toBe('Jan 5, 2024');
    });

    it('should format different years correctly', () => {
      expect(component.formatDate('2023-01-15')).toBe('Jan 15, 2023');
      expect(component.formatDate('2025-01-15')).toBe('Jan 15, 2025');
    });

    it('should handle various date formats', () => {
      const date1 = component.formatDate('2024-06-20');
      expect(date1).toBe('Jun 20, 2024');

      const date2 = component.formatDate('2024-11-01');
      expect(date2).toBe('Nov 1, 2024');
    });
  });

  describe('onDeleteClick Method', () => {
    let confirmSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      const testSession = createTestSession({ id: 'delete-test-id' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
      confirmSpy = vi.spyOn(window, 'confirm');
    });

    it('should emit deleteClicked output when user confirms deletion', () => {
      confirmSpy.mockReturnValue(true);
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');

      component.onDeleteClick();

      expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this running session?');
      expect(emitSpy).toHaveBeenCalledWith('delete-test-id');
    });

    it('should NOT emit deleteClicked output when user cancels', () => {
      confirmSpy.mockReturnValue(false);
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');

      component.onDeleteClick();

      expect(confirmSpy).toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit correct session ID', () => {
      const testSession = createTestSession({ id: 'specific-id-123' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      confirmSpy.mockReturnValue(true);
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');

      component.onDeleteClick();

      expect(emitSpy).toHaveBeenCalledWith('specific-id-123');
    });
  });

  describe('Template: Session Data Display', () => {
    it('should display formatted date in header', () => {
      const testSession = createTestSession({ date: '2024-01-15' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const dateElement = compiled.querySelector('.session-card__date');

      expect(dateElement).toBeTruthy();
      expect(dateElement.textContent.trim()).toBe('Jan 15, 2024');
    });

    it('should display distance with km suffix', () => {
      const testSession = createTestSession({ distance: 5.5 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const distanceStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Distance'
      );

      expect(distanceStat).toBeTruthy();
      const valueElement = distanceStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('5.5 km');
    });

    it('should display formatted time using formatTime method', () => {
      const testSession = createTestSession({ minutes: 30, seconds: 45 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const timeStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Time'
      );

      expect(timeStat).toBeTruthy();
      const valueElement = timeStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('30:45');
    });

    it('should display feeling value', () => {
      const testSession = createTestSession({ feeling: 'Great' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const feelingStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Feeling'
      );

      expect(feelingStat).toBeTruthy();
      const valueElement = feelingStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('Great');
    });

    it('should render all three stats (Distance, Time, Feeling)', () => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');

      expect(statElements.length).toBe(3);

    const labels = Array.from<Element>(statElements).map(el =>
        el.querySelector('.session-card__label')?.textContent?.trim()
    );

      expect(labels).toContain('Distance');
      expect(labels).toContain('Time');
      expect(labels).toContain('Feeling');
    });
  });

  describe('Template: Delete Button', () => {
    beforeEach(() => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
    });

    it('should render delete button with × symbol', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete');

      expect(deleteButton).toBeTruthy();
      expect(deleteButton.textContent.trim()).toBe('×');
    });

    it('should have type="button" attribute', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete');

      expect(deleteButton).toBeTruthy();
      expect(deleteButton.getAttribute('type')).toBe('button');
    });

    it('should have correct CSS class', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete');

      expect(deleteButton).toBeTruthy();
      expect(deleteButton.classList.contains('session-card__delete')).toBe(true);
    });

    it('should call onDeleteClick when clicked', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete') as HTMLButtonElement;
      const onDeleteClickSpy = vi.spyOn(component, 'onDeleteClick');

      deleteButton.click();

      expect(onDeleteClickSpy).toHaveBeenCalled();
    });
  });

  describe('Template: Output Events', () => {
    beforeEach(() => {
      const testSession = createTestSession({ id: 'event-test-id' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
    });

    it('should emit deleteClicked output when delete is confirmed', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete') as HTMLButtonElement;
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      deleteButton.click();

      expect(emitSpy).toHaveBeenCalledWith('event-test-id');
    });

    it('should emit correct session ID', () => {
      const testSession = createTestSession({ id: 'specific-event-id' });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete') as HTMLButtonElement;
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      deleteButton.click();

      expect(emitSpy).toHaveBeenCalledWith('specific-event-id');
    });

    it('should NOT emit when delete is cancelled', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete') as HTMLButtonElement;
      const emitSpy = vi.spyOn(component.deleteClicked, 'emit');
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      deleteButton.click();

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('Template: CSS Classes', () => {
    beforeEach(() => {
      const testSession = createTestSession();
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();
    });

    it('should have session-card root class', () => {
      const compiled = fixture.nativeElement;
      const rootElement = compiled.querySelector('.session-card');

      expect(rootElement).toBeTruthy();
    });

    it('should have session-card__header class', () => {
      const compiled = fixture.nativeElement;
      const headerElement = compiled.querySelector('.session-card__header');

      expect(headerElement).toBeTruthy();
    });

    it('should have session-card__date class', () => {
      const compiled = fixture.nativeElement;
      const dateElement = compiled.querySelector('.session-card__date');

      expect(dateElement).toBeTruthy();
    });

    it('should have session-card__delete class', () => {
      const compiled = fixture.nativeElement;
      const deleteButton = compiled.querySelector('.session-card__delete');

      expect(deleteButton).toBeTruthy();
    });

    it('should have session-card__body class', () => {
      const compiled = fixture.nativeElement;
      const bodyElement = compiled.querySelector('.session-card__body');

      expect(bodyElement).toBeTruthy();
    });

    it('should have session-card__stat classes', () => {
      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');

      expect(statElements.length).toBe(3);
    });

    it('should have session-card__value--feeling modifier class on feeling value', () => {
      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const feelingStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Feeling'
      );

      expect(feelingStat).toBeTruthy();
      const valueElement = feelingStat?.querySelector('.session-card__value');
      expect(valueElement?.classList.contains('session-card__value--feeling')).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle all feeling values correctly', () => {
      const feelings: RunningSession['feeling'][] = ['Strenuous', 'Okay', 'Good', 'Great'];

      feelings.forEach(feeling => {
        const testSession = createTestSession({ feeling });
        fixture.componentRef.setInput('session', testSession);
        fixture.detectChanges();

        const compiled = fixture.nativeElement;
        const statElements = compiled.querySelectorAll('.session-card__stat');
        const feelingStat = (Array.from(statElements) as Element[]).find((el: Element) =>
          el.querySelector('.session-card__label')?.textContent?.trim() === 'Feeling'
        );

        expect(feelingStat).toBeTruthy();
        const valueElement = feelingStat?.querySelector('.session-card__value');
        expect(valueElement?.textContent.trim()).toBe(feeling);
      });
    });

    it('should handle zero distance', () => {
      const testSession = createTestSession({ distance: 0 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const distanceStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Distance'
      );

      expect(distanceStat).toBeTruthy();
      const valueElement = distanceStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('0 km');
    });

    it('should handle zero time (0:00)', () => {
      const testSession = createTestSession({ minutes: 0, seconds: 0 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const timeStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Time'
      );

      expect(timeStat).toBeTruthy();
      const valueElement = timeStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('00:00');
    });

    it('should handle very large distance values', () => {
      const testSession = createTestSession({ distance: 999.99 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const distanceStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Distance'
      );

      expect(distanceStat).toBeTruthy();
      const valueElement = distanceStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('999.99 km');
    });

    it('should handle very large time values', () => {
      const testSession = createTestSession({ minutes: 999, seconds: 59 });
      fixture.componentRef.setInput('session', testSession);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const statElements = compiled.querySelectorAll('.session-card__stat');
      const timeStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Time'
      );

      expect(timeStat).toBeTruthy();
      const valueElement = timeStat?.querySelector('.session-card__value');
      expect(valueElement?.textContent.trim()).toBe('999:59');
    });

    it('should update reactively when session input changes', () => {
      const testSession1 = createTestSession({ distance: 5.0, feeling: 'Good' });
      fixture.componentRef.setInput('session', testSession1);
      fixture.detectChanges();

      let compiled = fixture.nativeElement;
      let statElements = compiled.querySelectorAll('.session-card__stat');
      let distanceStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Distance'
      );
      expect(distanceStat?.querySelector('.session-card__value')?.textContent.trim()).toBe('5 km');

      const testSession2 = createTestSession({ distance: 10.5, feeling: 'Great' });
      fixture.componentRef.setInput('session', testSession2);
      fixture.detectChanges();

      compiled = fixture.nativeElement;
      statElements = compiled.querySelectorAll('.session-card__stat');
      distanceStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Distance'
      );
      expect(distanceStat?.querySelector('.session-card__value')?.textContent.trim()).toBe('10.5 km');

      const feelingStat = (Array.from(statElements) as Element[]).find((el: Element) =>
        el.querySelector('.session-card__label')?.textContent?.trim() === 'Feeling'
      );
      expect(feelingStat?.querySelector('.session-card__value')?.textContent.trim()).toBe('Great');
    });
  });
});
