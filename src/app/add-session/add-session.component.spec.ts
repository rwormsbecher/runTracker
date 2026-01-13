import { describe, it, expect, beforeEach, vi } from 'vitest';


import { TestBed } from '@angular/core/testing';


import { Router } from '@angular/router';


import { AddSessionComponent } from './add-session.component';


import { RunningSessionService } from '../services/running-session.service';





describe('AddSessionComponent', () => {


    let mockRouter: { navigate: ReturnType<typeof vi.fn> };


    let mockSessionService: { addSession: ReturnType<typeof vi.fn> };





    beforeEach(async () => {


        mockRouter = {


            navigate: vi.fn()


        };





        mockSessionService = {


            addSession: vi.fn()


        };





        await TestBed.configureTestingModule({


            imports: [AddSessionComponent],


            providers: [


                { provide: Router, useValue: mockRouter },


                { provide: RunningSessionService, useValue: mockSessionService }


            ]


        }).compileComponents();


    });





    it('should create', () => {


        const fixture = TestBed.createComponent(AddSessionComponent);


        const component = fixture.componentInstance;


        expect(component).toBeTruthy();


    });





    describe('Form Initialization', () => {


        it('should initialize form with default values', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            expect(component.form.controls.distance.value).toBe(0);


            expect(component.form.controls.minutes.value).toBe(0);


            expect(component.form.controls.seconds.value).toBe(0);


            expect(component.form.controls.feeling.value).toBe('good');


        });





        it('should have all form controls defined', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            expect(component.form.controls.distance).toBeDefined();


            expect(component.form.controls.minutes).toBeDefined();


            expect(component.form.controls.seconds).toBeDefined();


            expect(component.form.controls.feeling).toBeDefined();


        });


    });





    describe('Form Validation', () => {


        describe('distance field', () => {


            it('should be invalid when less than 0.1', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.distance.setValue(0);


                expect(component.form.controls.distance.invalid).toBe(true);


            });





            it('should be valid when between 0.1 and 999', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.distance.setValue(5);


                expect(component.form.controls.distance.valid).toBe(true);


            });





            it('should be invalid when greater than 999', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.distance.setValue(1000);


                expect(component.form.controls.distance.invalid).toBe(true);


            });


        });





        describe('minutes field', () => {


            it('should be valid when 0', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.minutes.setValue(0);


                expect(component.form.controls.minutes.valid).toBe(true);


            });





            it('should be invalid when less than 0', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.minutes.setValue(-1);


                expect(component.form.controls.minutes.invalid).toBe(true);


            });





            it('should be invalid when greater than 999', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.minutes.setValue(1000);


                expect(component.form.controls.minutes.invalid).toBe(true);


            });


        });





        describe('seconds field', () => {


            it('should be valid when between 0 and 59', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.seconds.setValue(30);


                expect(component.form.controls.seconds.valid).toBe(true);


            });





            it('should be invalid when less than 0', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.seconds.setValue(-1);


                expect(component.form.controls.seconds.invalid).toBe(true);


            });





            it('should be invalid when greater than 59', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.seconds.setValue(60);


                expect(component.form.controls.seconds.invalid).toBe(true);


            });


        });





        describe('feeling field', () => {


            it('should be required', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                component.form.controls.feeling.setValue('');


                expect(component.form.controls.feeling.invalid).toBe(true);


            });





            it('should be valid with default value', () => {


                const fixture = TestBed.createComponent(AddSessionComponent);


                const component = fixture.componentInstance;





                expect(component.form.controls.feeling.valid).toBe(true);


            });


        });


    });





    describe('isFormValid getter', () => {


        it('should return false when form is invalid', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(0); // Invalid


            component.form.controls.minutes.setValue(5);


            expect(component.isFormValid).toBe(false);


        });





        it('should return false when time is zero (no minutes and no seconds)', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(0);


            component.form.controls.seconds.setValue(0);


            expect(component.isFormValid).toBe(false);


        });





        it('should return true when form is valid and has minutes', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(30);


            component.form.controls.seconds.setValue(0);


            expect(component.isFormValid).toBe(true);


        });





        it('should return true when form is valid and has seconds', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(0);


            component.form.controls.seconds.setValue(45);


            expect(component.isFormValid).toBe(true);


        });





        it('should return true when form is valid and has both minutes and seconds', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(30);


            component.form.controls.seconds.setValue(45);


            expect(component.isFormValid).toBe(true);


        });


    });





    describe('onSubmit', () => {


        it('should not submit when form is invalid', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(0); // Invalid


            component.onSubmit();





            expect(mockSessionService.addSession).not.toHaveBeenCalled();


            expect(mockRouter.navigate).not.toHaveBeenCalled();


        });





        it('should not submit when time is zero', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(0);


            component.form.controls.seconds.setValue(0);


            component.onSubmit();





            expect(mockSessionService.addSession).not.toHaveBeenCalled();


            expect(mockRouter.navigate).not.toHaveBeenCalled();


        });





        it('should call sessionService.addSession with correct data when form is valid', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(10);


            component.form.controls.minutes.setValue(45);


            component.form.controls.seconds.setValue(30);


            component.form.controls.feeling.setValue('Great');





            component.onSubmit();





            expect(mockSessionService.addSession).toHaveBeenCalledWith({


                distance: 10,


                minutes: 45,


                seconds: 30,


                feeling: 'Great',


                date: expect.any(String)


            });


        });





        it('should navigate to home after successful submission', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(30);


            component.form.controls.seconds.setValue(0);





            component.onSubmit();





            expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);


        });





        it('should submit with current date as ISO string', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.form.controls.distance.setValue(5);


            component.form.controls.minutes.setValue(30);





            const beforeSubmit = new Date().toISOString();


            component.onSubmit();


            const afterSubmit = new Date().toISOString();





            const callArgs = mockSessionService.addSession.mock.calls[0][0];


            expect(callArgs.date).toBeDefined();


            expect(callArgs.date >= beforeSubmit).toBe(true);


            expect(callArgs.date <= afterSubmit).toBe(true);


        });


    });





    describe('onCancel', () => {


        it('should navigate to home when cancel is clicked', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.onCancel();





            expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);


        });





        it('should not call sessionService when cancel is clicked', () => {


            const fixture = TestBed.createComponent(AddSessionComponent);


            const component = fixture.componentInstance;





            component.onCancel();





            expect(mockSessionService.addSession).not.toHaveBeenCalled();


        });


    });


});
