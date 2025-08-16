import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Captures the canvas as an image and downloads it
 * @param {string} format - The image format ('jpeg', 'png', 'jpg')
 * @param {string} filename - The filename for the downloaded image
 */
export const captureCanvasAsImage = async (format = 'png', filename = 'dashboard') => {
  try {
    // Find the canvas element
    const canvasElement = document.querySelector('[data-canvas="true"]');
    if (!canvasElement) {
      throw new Error('Canvas element not found');
    }

    // Use html2canvas to capture the canvas
    const html2canvas = (await import('html2canvas')).default;
    
    const canvas = await html2canvas(canvasElement, {
      backgroundColor: null,
      scale: 2, // Higher quality
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: canvasElement.scrollWidth,
      height: canvasElement.scrollHeight,
      scrollX: 0,
      scrollY: 0,
      windowWidth: canvasElement.scrollWidth,
      windowHeight: canvasElement.scrollHeight
    });

    // Convert to blob
    const blob = await new Promise(resolve => {
      canvas.toBlob(resolve, `image/${format}`, 0.9);
    });

    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error('Error capturing canvas:', error);
    throw error;
  }
};

/**
 * Shows a format selection dialog and captures the canvas
 * @param {string} defaultFormat - Default format to use
 */
export const saveDashboardAsImage = async (defaultFormat = 'png') => {
  try {
    // Create a simple format selection dialog
    const format = await new Promise((resolve) => {
      const dialog = document.createElement('div');
      dialog.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
      `;
      
      const content = document.createElement('div');
      content.style.cssText = `
        background: white;
        padding: 24px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        max-width: 400px;
        width: 90%;
      `;
      
      content.innerHTML = `
        <h3 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Save Dashboard as Image</h3>
        <p style="margin: 0 0 16px 0; color: #666;">Choose the image format:</p>
        <div style="display: flex; gap: 8px; margin-bottom: 16px;">
          <button id="png-btn" style="flex: 1; padding: 8px 16px; border: 1px solid #ddd; border-radius: 4px; background: ${defaultFormat === 'png' ? '#3b82f6' : 'white'}; color: ${defaultFormat === 'png' ? 'white' : 'black'}; cursor: pointer;">PNG</button>
          <button id="jpeg-btn" style="flex: 1; padding: 8px 16px; border: 1px solid #ddd; border-radius: 4px; background: ${defaultFormat === 'jpeg' ? '#3b82f6' : 'white'}; color: ${defaultFormat === 'jpeg' ? 'white' : 'black'}; cursor: pointer;">JPEG</button>
          <button id="jpg-btn" style="flex: 1; padding: 8px 16px; border: 1px solid #ddd; border-radius: 4px; background: ${defaultFormat === 'jpg' ? '#3b82f6' : 'white'}; color: ${defaultFormat === 'jpg' ? 'white' : 'black'}; cursor: pointer;">JPG</button>
        </div>
        <div style="display: flex; gap: 8px;">
          <button id="cancel-btn" style="flex: 1; padding: 8px 16px; border: 1px solid #ddd; border-radius: 4px; background: white; cursor: pointer;">Cancel</button>
          <button id="save-btn" style="flex: 1; padding: 8px 16px; border: 1px solid #3b82f6; border-radius: 4px; background: #3b82f6; color: white; cursor: pointer;">Save</button>
        </div>
      `;
      
      dialog.appendChild(content);
      document.body.appendChild(dialog);
      
      let selectedFormat = defaultFormat;
      
      // Update button styles
      const updateButtons = () => {
        document.getElementById('png-btn').style.background = selectedFormat === 'png' ? '#3b82f6' : 'white';
        document.getElementById('png-btn').style.color = selectedFormat === 'png' ? 'white' : 'black';
        document.getElementById('jpeg-btn').style.background = selectedFormat === 'jpeg' ? '#3b82f6' : 'white';
        document.getElementById('jpeg-btn').style.color = selectedFormat === 'jpeg' ? 'white' : 'black';
        document.getElementById('jpg-btn').style.background = selectedFormat === 'jpg' ? '#3b82f6' : 'white';
        document.getElementById('jpg-btn').style.color = selectedFormat === 'jpg' ? 'white' : 'black';
      };
      
      // Add event listeners
      document.getElementById('png-btn').addEventListener('click', () => {
        selectedFormat = 'png';
        updateButtons();
      });
      
      document.getElementById('jpeg-btn').addEventListener('click', () => {
        selectedFormat = 'jpeg';
        updateButtons();
      });
      
      document.getElementById('jpg-btn').addEventListener('click', () => {
        selectedFormat = 'jpg';
        updateButtons();
      });
      
      document.getElementById('cancel-btn').addEventListener('click', () => {
        document.body.removeChild(dialog);
        resolve(null);
      });
      
      document.getElementById('save-btn').addEventListener('click', () => {
        document.body.removeChild(dialog);
        resolve(selectedFormat);
      });
    });
    
    if (format) {
      await captureCanvasAsImage(format, `dashboard-${new Date().toISOString().slice(0, 10)}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error saving dashboard as image:', error);
    throw error;
  }
}; 