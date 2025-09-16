# MIRA Technical Guide

## Overview
This document captures complex technical fixes, architectural patterns, and common pitfalls encountered during MIRA development. It serves as a reference to avoid repeating the same mistakes and to understand the codebase architecture.

---

## Scope Management and Variable Access Patterns

### The Annotation Flag Scope Issue (Fixed: 2025-09-15)

#### Problem Description
The keyboard handling system for the annotation feature was not working correctly:
- **Ctrl+Enter** was not resuming video playback after saving annotations
- **Spacebar** was not pausing the video after completing annotations
- The system appeared to "remember" that an alphanumeric key was pressed indefinitely

#### Root Cause Analysis
The issue was a **JavaScript scope problem** with the `alphanumericKeyPressed` flag:

```javascript
// ❌ PROBLEMATIC CODE (Before Fix)
function setupKeyboardHandlers() {
    var annotationMode = false;
    var alphanumericKeyPressed = false; // Local variable inside function

    function handleKeyDown(event) {
        // This function can access alphanumericKeyPressed
        if (isAlphanumericKey(event.key)) {
            alphanumericKeyPressed = true; // ✅ Works
        }
    }

    // These functions are defined OUTSIDE setupKeyboardHandlers()
    vm.saveAnnotation = function() {
        // ❌ This tries to access alphanumericKeyPressed but it's out of scope!
        alphanumericKeyPressed = false; // ReferenceError or no-op
    };

    vm.cancelAnnotation = function() {
        // ❌ Same problem here
        alphanumericKeyPressed = false; // ReferenceError or no-op
    };
}
```

#### The Fix
**Solution**: Move the flag to the controller scope where all functions can access it:

```javascript
// ✅ CORRECT CODE (After Fix)
controller: ['$scope', '$timeout', function($scope, $timeout) {
    var vm = this;

    // Initialize controller state
    vm.alphanumericKeyPressed = false; // Controller-scoped variable

    function setupKeyboardHandlers() {
        function handleKeyDown(event) {
            if (isAlphanumericKey(event.key)) {
                vm.alphanumericKeyPressed = true; // ✅ Works
            }
        }
    }

    vm.saveAnnotation = function() {
        // ✅ Now this works because vm.alphanumericKeyPressed is accessible
        vm.alphanumericKeyPressed = false;
    };

    vm.cancelAnnotation = function() {
        // ✅ This also works
        vm.alphanumericKeyPressed = false;
    };
}]
```

#### Key Lessons Learned

1. **Scope Visibility**: Variables declared inside a function are only visible within that function and its nested functions
2. **Controller vs Function Scope**: Controller properties (`vm.property`) are accessible to all methods within the controller
3. **State Management**: Flags that need to be modified by multiple functions should be stored at the appropriate scope level
4. **Debugging Scope Issues**: Look for variables that are referenced but not defined in the current scope

### The Annotation Mode Scope Issue (Fixed: 2025-09-15)

#### Problem Description
After fixing the `alphanumericKeyPressed` scope issue, a new error appeared:
- **Error**: `Uncaught ReferenceError: annotationMode is not defined`
- **Location**: Line 1161 in `vm.saveAnnotation()` function
- **Symptom**: Application crashed when trying to save annotations

#### Root Cause Analysis
This was **another scope problem** with the `annotationMode` variable:

```javascript
// ❌ PROBLEMATIC CODE (Before Fix)
function setupKeyboardHandlers() {
    var annotationMode = false; // Local variable inside function

    function handleKeyDown(event) {
        if (annotationMode) { // ✅ Works - same scope
            // Handle annotation mode
        }
    }

    function startAnnotationMode() {
        annotationMode = true; // ✅ Works - same scope
    }
}

// These functions are defined OUTSIDE setupKeyboardHandlers()
vm.saveAnnotation = function() {
    // ❌ This tries to access annotationMode but it's out of scope!
    annotationMode = false; // ReferenceError: annotationMode is not defined
};

vm.cancelAnnotation = function() {
    // ❌ Same problem here
    annotationMode = false; // ReferenceError: annotationMode is not defined
};
```

#### The Fix
**Solution**: Move the flag to the controller scope where all functions can access it:

```javascript
// ✅ CORRECT CODE (After Fix)
controller: ['$scope', '$timeout', function($scope, $timeout) {
    var vm = this;

    // Initialize controller state
    vm.annotationMode = false; // Controller-scoped variable

    function setupKeyboardHandlers() {
        function handleKeyDown(event) {
            if (vm.annotationMode) { // ✅ Works
                // Handle annotation mode
            }
        }

        function startAnnotationMode() {
            vm.annotationMode = true; // ✅ Works
        }
    }

    vm.saveAnnotation = function() {
        // ✅ Now this works because vm.annotationMode is accessible
        vm.annotationMode = false;
    };

    vm.cancelAnnotation = function() {
        // ✅ This also works
        vm.annotationMode = false;
    };
}]
```

#### Key Lessons Learned

1. **Multiple Scope Issues**: The same pattern can affect multiple variables in the same codebase
2. **Systematic Approach**: When fixing one scope issue, check for similar patterns with other variables
3. **Consistent State Management**: All shared state should be at the same scope level
4. **Error Patterns**: `ReferenceError: variable is not defined` is a strong indicator of scope issues

---

## AngularJS Architecture Patterns

### Controller Structure
```javascript
// Standard MIRA controller pattern
controller: ['$scope', '$timeout', function($scope, $timeout) {
    var vm = this; // ViewModel pattern

    // 1. Initialize all state variables
    vm.property1 = initialValue;
    vm.property2 = initialValue;

    // 2. Define lifecycle methods
    vm.$onInit = function() {
        // Initialization logic
    };

    // 3. Define public methods
    vm.publicMethod = function() {
        // Method implementation
    };

    // 4. Define private helper functions
    function privateHelper() {
        // Helper implementation
    }

    // 5. Setup event handlers
    function setupEventHandlers() {
        // Event handling logic
    }
}]
```

### Variable Scope Hierarchy (Most to Least Accessible)

1. **Controller Properties** (`vm.property`)
   - ✅ Accessible to all controller methods
   - ✅ Accessible to template
   - ✅ Persists for controller lifetime
   - **Use for**: State that needs to be shared across methods

2. **Controller Variables** (`var variable`)
   - ✅ Accessible to all controller methods
   - ❌ Not accessible to template
   - ✅ Persists for controller lifetime
   - **Use for**: Internal state that doesn't need template access

3. **Function Variables** (`var variable` inside function)
   - ✅ Accessible only within that function and nested functions
   - ❌ Not accessible to other functions
   - ❌ Not accessible to template
   - **Use for**: Temporary state within a single operation

---

## Common Anti-Patterns to Avoid

### 1. Scope Leakage
```javascript
// ❌ DON'T: Declare shared state in nested functions
function setupHandlers() {
    var sharedFlag = false; // Only accessible within this function
    var annotationMode = false; // Another example of the same problem

    vm.method1 = function() {
        sharedFlag = true; // Works
        annotationMode = true; // Works
    };

    vm.method2 = function() {
        sharedFlag = false; // ReferenceError!
        annotationMode = false; // ReferenceError!
    };
}

// ✅ DO: Declare shared state at controller level
controller: function() {
    var vm = this;
    vm.sharedFlag = false; // Accessible everywhere
    vm.annotationMode = false; // Accessible everywhere

    vm.method1 = function() {
        vm.sharedFlag = true; // Works
        vm.annotationMode = true; // Works
    };

    vm.method2 = function() {
        vm.sharedFlag = false; // Works
        vm.annotationMode = false; // Works
    };
}
```

### 2. Inconsistent State Management
```javascript
// ❌ DON'T: Mix different scope levels for related state
var localFlag = false;        // Function scope
vm.controllerFlag = false;    // Controller scope
var annotationMode = false;   // Function scope (WRONG!)
vm.alphanumericKeyPressed = false; // Controller scope (RIGHT!)

// ✅ DO: Keep related state at the same scope level
vm.annotationMode = false;
vm.alphanumericKeyPressed = false;
vm.annotationTimestamp = 0;
```

### 3. Missing State Reset
```javascript
// ❌ DON'T: Forget to reset flags when operations complete
vm.startOperation = function() {
    vm.operationInProgress = true;
    // ... do work ...
    // Forgot to reset vm.operationInProgress = false;
};

// ✅ DO: Always reset state when operations complete
vm.startOperation = function() {
    vm.operationInProgress = true;
    // ... do work ...
    vm.operationInProgress = false; // Reset state
};
```

---

## Debugging Scope Issues

### Symptoms of Scope Problems
1. **ReferenceError**: "variable is not defined"
2. **Silent failures**: Code runs but doesn't work as expected
3. **Inconsistent behavior**: Sometimes works, sometimes doesn't
4. **State not persisting**: Variables reset unexpectedly

### Debugging Steps
1. **Check variable declaration location**: Is it in the right scope?
2. **Verify access patterns**: Can all functions that need it actually access it?
3. **Add console.log statements**: Log variable values at key points
4. **Use browser dev tools**: Set breakpoints and inspect scope

### Example Debugging Session
```javascript
// Add debugging to understand scope issues
function handleKeyDown(event) {
    console.log('Keydown event:', event.key);
    console.log('alphanumericKeyPressed:', vm.alphanumericKeyPressed); // Check if accessible
    console.log('vm object:', vm); // Inspect vm properties

    if (isAlphanumericKey(event.key)) {
        console.log('Setting flag to true');
        vm.alphanumericKeyPressed = true;
        console.log('Flag after setting:', vm.alphanumericKeyPressed);
    }
}
```

---

## Best Practices for MIRA Development

### 1. State Management
- **Use `vm.property` for all shared state**
- **Initialize all state variables at controller creation**
- **Reset state when operations complete**
- **Group related state variables together**

### 2. Function Organization
- **Keep related functions together**
- **Use descriptive names for state variables**
- **Add comments explaining complex state logic**
- **Test state transitions thoroughly**

### 3. Error Prevention
- **Always check variable scope before using**
- **Use consistent naming conventions**
- **Add defensive programming (null checks, etc.)**
- **Document complex state interactions**

---

## Future Considerations

### When Adding New Features
1. **Identify all state variables needed**
2. **Determine the appropriate scope for each variable**
3. **Plan how state will be shared between functions**
4. **Consider state reset scenarios**
5. **Test all state transitions**

### When Debugging Issues
1. **Check scope first** - it's often the root cause
2. **Look for state that's not being reset**
3. **Verify all functions can access needed variables**
4. **Add logging to trace state changes**

### Systematic Scope Issue Resolution
When you encounter one scope issue, **systematically check for similar patterns**:

1. **Search for all variables** that might have the same scope problem
2. **Look for patterns** like:
   - Variables declared in `setupKeyboardHandlers()` or similar functions
   - Variables accessed by multiple controller methods
   - Variables that cause `ReferenceError` when accessed from different functions

3. **Fix all related issues at once** to prevent cascading problems
4. **Test thoroughly** after scope fixes to ensure no new issues were introduced

**Example**: After fixing `alphanumericKeyPressed`, we found `annotationMode` had the same issue. A systematic search would have caught both at once.

---

*This document should be updated whenever complex architectural fixes are made to capture the lessons learned and prevent similar issues in the future.*
