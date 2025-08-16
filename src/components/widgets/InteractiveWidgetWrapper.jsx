import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { useWidgetState } from '../../hooks/useWidgetState';

// Enhanced drag and drop functionality
export function DraggableWidget({ 
  children, 
  widget, 
  onDragStart, 
  onDragEnd, 
  onResize,
  disabled = false,
  className = ""
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
  const [showGuides, setShowGuides] = useState(false);
  
  const elementRef = useRef(null);
  const { dispatch } = useDashboard();
  const { updateState } = useWidgetState(widget.id, widget);

  // Handle drag start
  const handleDragStart = useCallback((e) => {
    if (disabled || isResizing) return;
    
    const rect = elementRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    
    setDragOffset({ x: offsetX, y: offsetY });
    setIsDragging(true);
    setShowGuides(true);
    
    if (onDragStart) {
      onDragStart(widget, e);
    }
    
    // Add global mouse move and up listeners
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
    
    // Prevent text selection
    e.preventDefault();
  }, [disabled, isResizing, widget, onDragStart]);

  // Handle drag move
  const handleDragMove = useCallback((e) => {
    if (!isDragging || !elementRef.current) return;
    
    const container = elementRef.current.parentElement;
    const containerRect = container.getBoundingClientRect();
    
    let newX = e.clientX - containerRect.left - dragOffset.x;
    let newY = e.clientY - containerRect.top - dragOffset.y;
    
    // Snap to grid (optional)
    const gridSize = 10;
    newX = Math.round(newX / gridSize) * gridSize;
    newY = Math.round(newY / gridSize) * gridSize;
    
    // Boundary constraints
    const maxX = containerRect.width - elementRef.current.offsetWidth;
    const maxY = containerRect.height - elementRef.current.offsetHeight;
    
    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));
    
    // Update position
    elementRef.current.style.transform = `translate(${newX}px, ${newY}px)`;
    elementRef.current.dataset.x = newX;
    elementRef.current.dataset.y = newY;
    
  }, [isDragging, dragOffset]);

  // Handle drag end
  const handleDragEnd = useCallback((e) => {
    if (!isDragging) return;
    
    setIsDragging(false);
    setShowGuides(false);
    
    // Save final position
    const newX = parseInt(elementRef.current.dataset.x) || widget.x;
    const newY = parseInt(elementRef.current.dataset.y) || widget.y;
    
    updateState({
      x: newX,
      y: newY,
      lastModified: new Date().toISOString()
    });
    
    if (onDragEnd) {
      onDragEnd(widget, { x: newX, y: newY }, e);
    }
    
    // Remove global listeners
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
    
  }, [isDragging, widget, updateState, onDragEnd]);

  // Handle resize start
  const handleResizeStart = useCallback((e, direction) => {
    if (disabled) return;
    
    e.stopPropagation();
    setIsResizing(true);
    setShowGuides(true);
    
    const rect = elementRef.current.getBoundingClientRect();
    setInitialSize({ width: rect.width, height: rect.height });
    
    const handleResizeMove = (e) => {
      if (!elementRef.current) return;
      
      const rect = elementRef.current.getBoundingClientRect();
      let newWidth = rect.width;
      let newHeight = rect.height;
      
      if (direction.includes('right')) {
        newWidth = Math.max(100, e.clientX - rect.left);
      }
      if (direction.includes('bottom')) {
        newHeight = Math.max(100, e.clientY - rect.top);
      }
      
      // Snap to grid
      const gridSize = 10;
      newWidth = Math.round(newWidth / gridSize) * gridSize;
      newHeight = Math.round(newHeight / gridSize) * gridSize;
      
      elementRef.current.style.width = `${newWidth}px`;
      elementRef.current.style.height = `${newHeight}px`;
    };
    
    const handleResizeEnd = () => {
      setIsResizing(false);
      setShowGuides(false);
      
      const rect = elementRef.current.getBoundingClientRect();
      updateState({
        width: rect.width,
        height: rect.height,
        lastModified: new Date().toISOString()
      });
      
      if (onResize) {
        onResize(widget, { width: rect.width, height: rect.height });
      }
      
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
    };
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
    
  }, [disabled, widget, updateState, onResize]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
    };
  }, [handleDragMove, handleDragEnd]);

  return (
    <div
      ref={elementRef}
      className={`
        ${className}
        ${isDragging ? 'cursor-grabbing z-50 shadow-2xl' : 'cursor-grab'}
        ${isResizing ? 'cursor-nw-resize' : ''}
        ${showGuides ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}
        transition-shadow duration-200 relative group
      `}
      style={{
        transform: `translate(${widget.x || 0}px, ${widget.y || 0}px)`,
        width: widget.width || 300,
        height: widget.height || 200,
        position: 'absolute'
      }}
      data-widget-id={widget.id}
      data-x={widget.x || 0}
      data-y={widget.y || 0}
      onMouseDown={handleDragStart}
    >
      {children}
      
      {/* Resize handles */}
      {!disabled && (
        <>
          <div
            className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-nw-resize"
            onMouseDown={(e) => handleResizeStart(e, 'bottom-right')}
          />
          <div
            className="absolute -bottom-1 right-2 left-2 h-2 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-ns-resize"
            onMouseDown={(e) => handleResizeStart(e, 'bottom')}
          />
          <div
            className="absolute -right-1 top-2 bottom-2 w-2 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-ew-resize"
            onMouseDown={(e) => handleResizeStart(e, 'right')}
          />
        </>
      )}
      
      {/* Grid guides */}
      {showGuides && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-blue-100 bg-opacity-20 border-2 border-dashed border-blue-400" />
        </div>
      )}
    </div>
  );
}

// Widget selection and multi-select functionality
export function SelectableWidget({ 
  children, 
  widget, 
  isSelected = false, 
  onSelect, 
  onDeselect,
  className = ""
}) {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = useCallback((e) => {
    e.stopPropagation();
    
    if (isSelected && onDeselect) {
      onDeselect(widget);
    } else if (!isSelected && onSelect) {
      onSelect(widget, e.ctrlKey || e.metaKey); // Multi-select with Ctrl/Cmd
    }
  }, [isSelected, widget, onSelect, onDeselect]);

  return (
    <div
      className={`
        ${className}
        ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-75' : ''}
        ${isHovered ? 'ring-1 ring-gray-300' : ''}
        transition-all duration-200 relative
      `}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </div>
  );
}

// Context menu for widgets
export function WidgetContextMenu({ 
  widget, 
  isOpen, 
  position, 
  onClose, 
  onEdit, 
  onDuplicate, 
  onDelete,
  onBringToFront,
  onSendToBack
}) {
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const menuItems = [
    { label: 'Edit', icon: '✏️', action: onEdit },
    { label: 'Duplicate', icon: '📋', action: onDuplicate },
    { label: 'Bring to Front', icon: '⬆️', action: onBringToFront },
    { label: 'Send to Back', icon: '⬇️', action: onSendToBack },
    { label: 'Delete', icon: '🗑️', action: onDelete, danger: true }
  ];

  return (
    <div
      ref={menuRef}
      className="fixed bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg py-2 z-50 min-w-48"
      style={{
        left: position.x,
        top: position.y
      }}
    >
      <div className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-600">
        {widget.type} Widget
      </div>
      
      {menuItems.map((item, index) => (
        <button
          key={index}
          onClick={() => {
            item.action(widget);
            onClose();
          }}
          className={`
            w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2
            ${item.danger ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}
          `}
        >
          <span>{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}

// Widget toolbar for common actions
export function WidgetToolbar({ 
  widget, 
  isVisible = false, 
  onEdit, 
  onDuplicate, 
  onDelete, 
  onRefresh,
  position = 'top-right'
}) {
  if (!isVisible) return null;

  const positionClasses = {
    'top-right': 'absolute -top-2 -right-2',
    'top-left': 'absolute -top-2 -left-2',
    'bottom-right': 'absolute -bottom-2 -right-2',
    'bottom-left': 'absolute -bottom-2 -left-2'
  };

  const tools = [
    { icon: '🔄', action: onRefresh, tooltip: 'Refresh' },
    { icon: '✏️', action: onEdit, tooltip: 'Edit' },
    { icon: '📋', action: onDuplicate, tooltip: 'Duplicate' },
    { icon: '🗑️', action: onDelete, tooltip: 'Delete', danger: true }
  ];

  return (
    <div className={`${positionClasses[position]} flex gap-1 z-10`}>
      {tools.map((tool, index) => (
        <button
          key={index}
          onClick={(e) => {
            e.stopPropagation();
            tool.action(widget);
          }}
          title={tool.tooltip}
          className={`
            w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all duration-200 shadow-md
            ${tool.danger 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
            }
          `}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  );
}

// Combined interactive widget wrapper
export function InteractiveWidget({ 
  children, 
  widget, 
  isSelected = false,
  isDragDisabled = false,
  onSelect,
  onDeselect,
  onDragStart,
  onDragEnd,
  onResize,
  onEdit,
  onDuplicate,
  onDelete,
  onRefresh,
  className = ""
}) {
  const [contextMenu, setContextMenu] = useState({ isOpen: false, position: { x: 0, y: 0 } });
  const [showToolbar, setShowToolbar] = useState(false);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    setContextMenu({
      isOpen: true,
      position: { x: e.clientX, y: e.clientY }
    });
  }, []);

  const handleCloseContextMenu = useCallback(() => {
    setContextMenu({ isOpen: false, position: { x: 0, y: 0 } });
  }, []);

  return (
    <>
      <SelectableWidget
        widget={widget}
        isSelected={isSelected}
        onSelect={onSelect}
        onDeselect={onDeselect}
        className={className}
      >
        <DraggableWidget
          widget={widget}
          disabled={isDragDisabled}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onResize={onResize}
          className="w-full h-full"
        >
          <div
            onContextMenu={handleContextMenu}
            onMouseEnter={() => setShowToolbar(true)}
            onMouseLeave={() => setShowToolbar(false)}
            className="w-full h-full relative"
          >
            {children}
            
            <WidgetToolbar
              widget={widget}
              isVisible={showToolbar && !isDragDisabled}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
              onRefresh={onRefresh}
            />
          </div>
        </DraggableWidget>
      </SelectableWidget>
      
      <WidgetContextMenu
        widget={widget}
        isOpen={contextMenu.isOpen}
        position={contextMenu.position}
        onClose={handleCloseContextMenu}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onBringToFront={(w) => console.log('Bring to front:', w)}
        onSendToBack={(w) => console.log('Send to back:', w)}
      />
    </>
  );
}
