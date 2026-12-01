
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login';
import { AuthService } from '../../services/auth';

describe('LoginComponent', () => {

  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authServiceMock = {
    login: vi.fn(),
    saveSession: vi.fn()
  };

  const routerMock = {
    navigate: vi.fn()
  };

  beforeEach(async () => {

    vi.clearAllMocks();

    await TestBed.configureTestingModule({

      imports: [LoginComponent],

      providers: [
        {
          provide: AuthService,
          useValue: authServiceMock
        },
        {
          provide: Router,
          useValue: routerMock
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });


  // TEST 1: Component Creation

  it('should create the component', () => {

    expect(component).toBeTruthy();

  });


  // TEST 2: RMS Branding

  it('should display Recruitment Management System branding', () => {

    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('RMS');
    expect(element.textContent).toContain('Recruitment');
    expect(element.textContent).toContain('Welcome Back!');

  });


  // TEST 3: Default Language

  it('should have English as the default language', () => {

    expect(component.selectedLanguage).toBe('English');

    expect(component.languages).toContain('English');

  });


  // TEST 4: Empty Employee ID

  it('should show error when employee ID is empty', () => {

    component.employeeId = '';
    component.password = 'password123';

    component.login();

    expect(component.errorMessage)
      .toBe('Please enter your Employee ID.');

    expect(authServiceMock.login).not.toHaveBeenCalled();

  });


  // TEST 5: Empty Password

  it('should show error when password is empty', () => {

    component.employeeId = 'EMP001';
    component.password = '';

    component.login();

    expect(component.errorMessage)
      .toBe('Please enter your Password.');

    expect(authServiceMock.login).not.toHaveBeenCalled();

  });


  // TEST 6: Password Visibility

  it('should toggle password visibility', () => {

    expect(component.showPassword).toBe(false);

    component.togglePassword();

    expect(component.showPassword).toBe(true);

    component.togglePassword();

    expect(component.showPassword).toBe(false);

  });


  // TEST 7: Successful Login

  it('should login successfully', () => {

    const response = {
      token: 'test-token'
    };

    authServiceMock.login.mockReturnValue(of(response));

    component.employeeId = 'EMP001';
    component.password = 'password123';
    component.rememberMe = true;

    component.login();

    expect(authServiceMock.login)
      .toHaveBeenCalledWith('EMP001', 'password123');

    expect(authServiceMock.saveSession)
      .toHaveBeenCalledWith(response, true);

    expect(routerMock.navigate)
      .toHaveBeenCalledWith(['/dashboard']);

    expect(component.isLoading).toBe(false);

  });


  // TEST 8: Failed Login

  it('should handle login failure', () => {

    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Invalid credentials'
        }
      }))
    );

    component.employeeId = 'EMP001';
    component.password = 'wrong-password';

    component.login();

    expect(component.errorMessage)
      .toBe('Invalid credentials');

    expect(component.isLoading).toBe(false);

  });


  // TEST 9: Default Error Message

  it('should show default error when API message is unavailable', () => {

    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {}
      }))
    );

    component.employeeId = 'EMP001';
    component.password = 'password123';

    component.login();

    expect(component.errorMessage)
      .toBe('Unable to login. Please try again.');

  });


  // TEST 10: Prevent Multiple Login Requests

  it('should prevent login when already loading', () => {

    component.employeeId = 'EMP001';
    component.password = 'Admin@123';
    component.isLoading = true;

    component.login();

    expect(authServiceMock.login).not.toHaveBeenCalled();

  });


  // TEST 11: Forgot Password

  it('should execute forgot password functionality', () => {

    const alertSpy = vi.spyOn(window, 'alert')
      .mockImplementation(() => {});

    component.forgotPassword();

    expect(alertSpy).toHaveBeenCalled();

    alertSpy.mockRestore();

  });

});
