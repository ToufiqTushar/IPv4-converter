// Initialize particles.js
document.addEventListener('DOMContentLoaded', function() {
  particlesJS('particles-js', {
    particles: {
      number: { value: 80, density: { enable: true, value_area: 800 } },
      color: { value: "#0af" },
      shape: { type: "circle" },
      opacity: { value: 0.5, random: true },
      size: { value: 3, random: true },
      line_linked: { enable: true, distance: 150, color: "#0af", opacity: 0.2, width: 1 },
      move: { enable: true, speed: 2, direction: "none", random: true, straight: false, out_mode: "out" }
    },
    interactivity: {
      detect_on: "canvas",
      events: {
        onhover: { enable: true, mode: "grab" },
        onclick: { enable: true, mode: "push" }
      }
    }
  });

  // Initialize all components
  initConverter();
  initVisualizer();
  initNetworkSimulator();
  initIPv4Tools();
});

// Tab switching functionality
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// Packet tab switching
document.querySelectorAll('.packet-tab').forEach(tab => {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.packet-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.packet-tab-content').forEach(c => c.classList.remove('active'));
    
    this.classList.add('active');
    document.getElementById(this.dataset.tab).classList.add('active');
  });
});

// 1. IP Converter Functions
function initConverter() {
  const decimalIP = document.getElementById('decimalIP');
  const binaryIP = document.getElementById('binaryIP');
  const convertBtn = document.getElementById('convertBtn');
  const decFeedback = document.getElementById('decFeedback');
  const binFeedback = document.getElementById('binFeedback');
  const convertedDecimal = document.getElementById('convertedDecimal');
  const convertedBinary = document.getElementById('convertedBinary');
  const ipClassEl = document.getElementById('ipClass');
  const subnetMaskEl = document.getElementById('subnetMask');
  const hostsCountEl = document.getElementById('hostsCount');
  const historyLog = document.getElementById('historyLog');

  // State to prevent input loops
  let inputMode = null;

  // Validate decimal IP
  function validateDecimalIP(ip) {
    if (!ip) return false;
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    
    for (let part of parts) {
      if (part === '' || isNaN(part)) return false;
      const num = parseInt(part, 10);
      if (num < 0 || num > 255) return false;
      if (part.length > 1 && part[0] === '0') return false; // No leading zeros
    }
    return true;
  }

  // Validate binary IP
  function validateBinaryIP(ip) {
    if (!ip) return false;
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    
    for (let part of parts) {
      if (part.length !== 8) return false;
      if (!/^[01]+$/.test(part)) return false;
    }
    return true;
  }

  // Format decimal input
  function formatDecimalInput(value) {
    // Remove all non-digit and non-dot characters
    let formatted = value.replace(/[^\d.]/g, '');
    
    // Split by dots and limit to 4 octets
    let parts = formatted.split('.').slice(0, 4);
    
    // Remove leading zeros from each octet (except single zero)
    parts = parts.map(part => {
      if (part.length > 1 && part[0] === '0') {
        return part.replace(/^0+/, '') || '0';
      }
      return part;
    });
    
    return parts.join('.');
  }

  // Format binary input
  function formatBinaryInput(value) {
    // Remove all non-binary characters
    let cleaned = value.replace(/[^01.]/g, '');
    
    // Split by dots and limit to 4 octets
    let parts = cleaned.split('.').slice(0, 4);
    
    // Ensure each octet has exactly 8 bits
    parts = parts.map(part => {
      if (part.length > 8) return part.substring(0, 8);
      return part;
    });
    
    return parts.join('.');
  }

  // Decimal to binary conversion
  function decimalToBinary(ip) {
    if (!validateDecimalIP(ip)) return null;
    return ip.split('.').map(octet => {
      return parseInt(octet, 10).toString(2).padStart(8, '0');
    }).join('.');
  }

  // Binary to decimal conversion
  function binaryToDecimal(ip) {
    if (!validateBinaryIP(ip)) return null;
    return ip.split('.').map(bin => {
      return parseInt(bin, 2).toString();
    }).join('.');
  }

  // Get IP class
  function getIPClass(ip) {
    if (!validateDecimalIP(ip)) return '-';
    const firstOctet = parseInt(ip.split('.')[0], 10);
    
    if (firstOctet >= 1 && firstOctet <= 126) return 'A';
    if (firstOctet >= 128 && firstOctet <= 191) return 'B';
    if (firstOctet >= 192 && firstOctet <= 223) return 'C';
    if (firstOctet >= 224 && firstOctet <= 239) return 'D (Multicast)';
    if (firstOctet >= 240 && firstOctet <= 254) return 'E (Experimental)';
    return 'Unknown';
  }

  // Get subnet info
  function getSubnetInfo(ipClass) {
    switch (ipClass) {
      case 'A': return { mask: '255.0.0.0', hosts: '16,777,214' };
      case 'B': return { mask: '255.255.0.0', hosts: '65,534' };
      case 'C': return { mask: '255.255.255.0', hosts: '254' };
      default: return { mask: '-', hosts: '-' };
    }
  }

  // Show feedback
  function showFeedback(element, message, isValid) {
    element.textContent = message;
    element.className = `feedback ${isValid ? 'valid' : 'invalid'}`;
  }

  // Update UI
  function updateUI() {
    const decValue = decimalIP.value.trim();
    const binValue = binaryIP.value.trim();
    
    const decValid = validateDecimalIP(decValue);
    const binValid = validateBinaryIP(binValue);
    
    showFeedback(decFeedback, decValid ? 'Valid Decimal IP' : 'Invalid Decimal IP', decValid);
    showFeedback(binFeedback, binValid ? 'Valid Binary IP' : 'Invalid Binary IP', binValid);
    
    convertBtn.disabled = !(decValid || binValid);
    
    if (decValid) {
      const ipClass = getIPClass(decValue);
      const subnetInfo = getSubnetInfo(ipClass);
      
      ipClassEl.textContent = ipClass;
      subnetMaskEl.textContent = subnetInfo.mask;
      hostsCountEl.textContent = subnetInfo.hosts;
    } else if (binValid) {
      ipClassEl.textContent = '-';
      subnetMaskEl.textContent = '-';
      hostsCountEl.textContent = '-';
    } else {
      convertedDecimal.textContent = '-';
      convertedBinary.textContent = '-';
      ipClassEl.textContent = '-';
      subnetMaskEl.textContent = '-';
      hostsCountEl.textContent = '-';
    }
  }

  // Add history entry
  function addHistoryEntry(decimal, binary) {
    const entry = document.createElement('div');
    entry.className = 'history-entry';
    entry.innerHTML = `
      <span class="history-decimal">${decimal}</span>
      <span class="history-arrow">↔</span>
      <span class="history-binary">${binary}</span>
    `;
    
    historyLog.prepend(entry);
    
    // Limit history to 10 entries
    if (historyLog.children.length > 10) {
      historyLog.removeChild(historyLog.lastChild);
    }
  }

  // Event listeners
  decimalIP.addEventListener('input', function() {
    if (inputMode === 'binary') return;
    inputMode = 'decimal';
    
    this.value = formatDecimalInput(this.value);
    
    if (validateDecimalIP(this.value)) {
      binaryIP.value = decimalToBinary(this.value);
    } else {
      binaryIP.value = '';
    }
    
    updateUI();
    inputMode = null;
  });

  binaryIP.addEventListener('input', function() {
    if (inputMode === 'decimal') return;
    inputMode = 'binary';
    
    this.value = formatBinaryInput(this.value);
    
    if (validateBinaryIP(this.value)) {
      decimalIP.value = binaryToDecimal(this.value);
    } else {
      decimalIP.value = '';
    }
    
    updateUI();
    inputMode = null;
  });

  convertBtn.addEventListener('click', function() {
    const decValue = decimalIP.value.trim();
    const binValue = binaryIP.value.trim();
    
    if (validateDecimalIP(decValue)) {
      const binary = decimalToBinary(decValue);
      convertedDecimal.textContent = decValue;
      convertedBinary.textContent = binary;
      addHistoryEntry(decValue, binary);
    } 
    else if (validateBinaryIP(binValue)) {
      const decimal = binaryToDecimal(binValue);
      convertedDecimal.textContent = decimal;
      convertedBinary.textContent = binValue;
      addHistoryEntry(decimal, binValue);
    }
    
    // Show confetti effect
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  });

  // Initialize
  updateUI();
}

// 2. Enhanced Visualizer Functions
function initVisualizer() {
  const decToBinBtn = document.getElementById('decToBinBtn');
  const binToDecBtn = document.getElementById('binToDecBtn');
  const inputField = document.getElementById('visInputValue');
  const feedback = document.getElementById('visFeedback');
  const animationSpeed = document.getElementById('animationSpeed');
  const speedValue = document.getElementById('speedValue');
  const visualizationContainer = document.getElementById('visualizationContainer');
  const stepsContainer = document.getElementById('conversionSteps');

  let currentConversionType = 'decToBin';
  let animationDuration = 500;

  // Set up conversion type buttons
  decToBinBtn.addEventListener('click', function() {
    currentConversionType = 'decToBin';
    this.classList.add('active');
    binToDecBtn.classList.remove('active');
    inputField.placeholder = "e.g. 192.168.1.1";
    clearVisualization();
  });

  binToDecBtn.addEventListener('click', function() {
    currentConversionType = 'binToDec';
    this.classList.add('active');
    decToBinBtn.classList.remove('active');
    inputField.placeholder = "e.g. 11000000.10101000.00000001.00000001";
    clearVisualization();
  });

  // Animation speed control
  animationSpeed.addEventListener('input', function() {
    animationDuration = 1050 - this.value; // Invert so right is faster
    const speedText = 
      this.value < 300 ? 'Fast' : 
      this.value > 700 ? 'Slow' : 'Normal';
    speedValue.textContent = speedText;
  });

  // Input handling
  inputField.addEventListener('input', function() {
    const value = this.value.trim();
    
    if (currentConversionType === 'decToBin') {
      if (validateDecimalIP(value)) {
        feedback.textContent = 'Valid Decimal IP';
        feedback.className = 'feedback valid';
        visualizeDecimalToBinary(value);
      } else {
        feedback.textContent = value ? 'Invalid Decimal IP' : '';
        feedback.className = 'feedback invalid';
        clearVisualization();
      }
    } else {
      if (validateBinaryIP(value)) {
        feedback.textContent = 'Valid Binary IP';
        feedback.className = 'feedback valid';
        visualizeBinaryToDecimal(value);
      } else {
        feedback.textContent = value ? 'Invalid Binary IP' : '';
        feedback.className = 'feedback invalid';
        clearVisualization();
      }
    }
  });

  function clearVisualization() {
    visualizationContainer.innerHTML = `
      <div class="placeholder-message">
        <p>Enter a valid ${currentConversionType === 'decToBin' ? 'Decimal' : 'Binary'} IP address to begin visualization</p>
      </div>
    `;
    stepsContainer.innerHTML = `
      <div class="placeholder-message">
        <p>Conversion steps will appear here as the visualization progresses</p>
      </div>
    `;
  }

  function visualizeDecimalToBinary(decimalIP) {
    visualizationContainer.innerHTML = '';
    stepsContainer.innerHTML = '<h4>Decimal to Binary Conversion Steps:</h4>';
    
    const octets = decimalIP.split('.');
    
    octets.forEach((octet, octetIndex) => {
      const octetDiv = document.createElement('div');
      octetDiv.className = 'octet-visualization';
      
      const octetHeader = document.createElement('div');
      octetHeader.className = 'octet-header';
      octetHeader.textContent = `Octet ${octetIndex + 1}: ${octet}`;
      octetDiv.appendChild(octetHeader);
      
      const bitContainer = document.createElement('div');
      bitContainer.className = 'bit-container';
      
      let num = parseInt(octet, 10);
      const step = document.createElement('div');
      step.className = 'step';
      step.innerHTML = `<strong>Octet ${octetIndex + 1} (${octet}):</strong> Converting decimal to binary:`;
      stepsContainer.appendChild(step);
      
      for (let i = 7; i >= 0; i--) {
        const bitRow = document.createElement('div');
        bitRow.className = 'bit-row';
        
        const bitValue = Math.pow(2, i);
        const bitBox = document.createElement('div');
        bitBox.className = 'bit-value';
        
        const bitExplanation = document.createElement('div');
        bitExplanation.className = 'bit-explanation';
        
        setTimeout(() => {
          if (num >= bitValue) {
            bitBox.textContent = '1';
            bitBox.classList.add('active');
            step.innerHTML += `<br>${num} >= ${bitValue} → bit ${7-i}: 1 (remainder: ${num - bitValue})`;
            num -= bitValue;
          } else {
            bitBox.textContent = '0';
            step.innerHTML += `<br>${num} < ${bitValue} → bit ${7-i}: 0`;
          }
          
          bitExplanation.textContent = `Bit ${7-i} (Value: ${bitValue})`;
          
          if (i === 0) {
            const binaryResult = parseInt(octet, 10).toString(2).padStart(8, '0');
            const resultStep = document.createElement('div');
            resultStep.className = 'step result-step';
            resultStep.innerHTML = `<strong>Binary for octet ${octetIndex + 1}:</strong> ${binaryResult}`;
            stepsContainer.appendChild(resultStep);
          }
        }, (7 - i) * animationDuration + octetIndex * 8 * animationDuration);
        
        bitRow.appendChild(bitBox);
        bitRow.appendChild(bitExplanation);
        bitContainer.appendChild(bitRow);
      }
      
      octetDiv.appendChild(bitContainer);
      visualizationContainer.appendChild(octetDiv);
    });
  }

  function visualizeBinaryToDecimal(binaryIP) {
    visualizationContainer.innerHTML = '';
    stepsContainer.innerHTML = '<h4>Binary to Decimal Conversion Steps:</h4>';
    
    const octets = binaryIP.split('.');
    
    octets.forEach((octet, octetIndex) => {
      const octetDiv = document.createElement('div');
      octetDiv.className = 'octet-visualization';
      
      const octetHeader = document.createElement('div');
      octetHeader.className = 'octet-header';
      octetHeader.textContent = `Octet ${octetIndex + 1}: ${octet}`;
      octetDiv.appendChild(octetHeader);
      
      const bitContainer = document.createElement('div');
      bitContainer.className = 'bit-container';
      
      let decimalValue = 0;
      const step = document.createElement('div');
      step.className = 'step';
      step.innerHTML = `<strong>Octet ${octetIndex + 1} (${octet}):</strong> Converting binary to decimal:`;
      stepsContainer.appendChild(step);
      
      for (let i = 0; i < 8; i++) {
        const bitRow = document.createElement('div');
        bitRow.className = 'bit-row';
        
        const bit = octet[i];
        const bitBox = document.createElement('div');
        bitBox.className = 'bit-value';
        bitBox.textContent = bit;
        
        const power = 7 - i;
        const bitValue = Math.pow(2, power);
        const bitExplanation = document.createElement('div');
        bitExplanation.className = 'bit-explanation';
        
        setTimeout(() => {
          bitBox.classList.add('highlight');
          
          if (bit === '1') {
            decimalValue += bitValue;
            step.innerHTML += `<br>Bit ${i} is 1 → adding ${bitValue} (total: ${decimalValue})`;
          } else {
            step.innerHTML += `<br>Bit ${i} is 0 → adding 0 (total remains ${decimalValue})`;
          }
          
          bitExplanation.textContent = `Bit ${i} (Value: ${bitValue})`;
          
          if (i === 7) {
            const resultStep = document.createElement('div');
            resultStep.className = 'step result-step';
            resultStep.innerHTML = `<strong>Decimal for octet ${octetIndex + 1}:</strong> ${decimalValue}`;
            stepsContainer.appendChild(resultStep);
          }
        }, i * animationDuration + octetIndex * 8 * animationDuration);
        
        bitRow.appendChild(bitBox);
        bitRow.appendChild(bitExplanation);
        bitContainer.appendChild(bitRow);
      }
      
      octetDiv.appendChild(bitContainer);
      visualizationContainer.appendChild(octetDiv);
    });
  }
}

// 3. Enhanced Network Simulator Functions
function initNetworkSimulator() {
  const sendBtn = document.getElementById('sendMessageBtn');
  const senderIP = document.getElementById('senderIP');
  const receiverIP = document.getElementById('receiverIP');
  const messageInput = document.getElementById('messageToSend');
  const packetSize = document.getElementById('packetSize');
  const receivedMessage = document.getElementById('receivedMessage');
  const reassemblyProgress = document.getElementById('reassemblyProgress');
  const journeyLog = document.getElementById('journeyLog');

  // Update node IPs when inputs change
  senderIP.addEventListener('input', function() {
    document.getElementById('senderNodeIP').textContent = this.value;
    document.getElementById('sourceIPField').textContent = this.value;
  });

  receiverIP.addEventListener('input', function() {
    document.getElementById('receiverNodeIP').textContent = this.value;
    document.getElementById('destIPField').textContent = this.value;
  });

  // Send message button
  sendBtn.addEventListener('click', function() {
    const sender = senderIP.value.trim();
    const receiver = receiverIP.value.trim();
    const message = messageInput.value.trim();
    const size = packetSize.value;
    
    if (!validateDecimalIP(sender) || !validateDecimalIP(receiver)) {
      alert('Please enter valid IP addresses');
      return;
    }
    
    if (!message) {
      alert('Please enter a message to send');
      return;
    }
    
    simulateNetworkTransmission(sender, receiver, message, size);
  });

  function simulateNetworkTransmission(sender, receiver, message, size) {
    // Clear previous simulation
    document.getElementById('packetContainer').innerHTML = '';
    journeyLog.innerHTML = '<div class="log-entry">Starting transmission...</div>';
    receivedMessage.innerHTML = '<div class="message-placeholder">Receiving packets...</div>';
    reassemblyProgress.style.width = '0%';
    
    // Calculate packet count based on message size and packet size
    const packetCount = calculatePacketCount(message, size);
    const packets = createPackets(message, packetCount);
    
    // Simulate sending each packet
    packets.forEach((packet, index) => {
      const delay = index * 1000; // Stagger packet sending
      
      setTimeout(() => {
        sendPacket(packet, index, packets.length, sender, receiver);
      }, delay);
    });
  }

  function sendPacket(packet, packetIndex, totalPackets, sender, receiver) {
    const packetContainer = document.getElementById('packetContainer');
    
    // Create packet element
    const packetElement = document.createElement('div');
    packetElement.className = 'network-packet';
    packetElement.innerHTML = `<div class="packet-bits">P${packetIndex + 1}</div>`;
    packetContainer.appendChild(packetElement);
    
    // Add journey log entry
    addLogEntry(journeyLog, `Packet ${packetIndex + 1} created at sender (${sender})`);
    
    // Animate packet through network
    animatePacket(packetElement, packetIndex, totalPackets, receiver, packet);
  }

  function animatePacket(packetElement, packetIndex, totalPackets, receiver, packet) {
    const routers = document.querySelectorAll('.router-icon');
    const animationDuration = 2000;
    let currentPosition = 0;
    
    // Animate through each router
    routers.forEach((router, i) => {
      setTimeout(() => {
        // Position packet at router
        const routerRect = router.getBoundingClientRect();
        const containerRect = packetElement.parentElement.getBoundingClientRect();
        const xPos = routerRect.left - containerRect.left + routerRect.width/2 - 20;
        
        packetElement.style.left = `${xPos}px`;
        packetElement.style.top = '5px';
        
        // Add log entry
        addLogEntry(journeyLog, `Packet ${packetIndex + 1} arrived at Router ${i + 1}`);
        
        // Simulate routing delay
        setTimeout(() => {
          addLogEntry(journeyLog, `Packet ${packetIndex + 1} forwarded by Router ${i + 1}`);
        }, 300);
        
      }, currentPosition);
      
      currentPosition += animationDuration / routers.length;
    });
    
    // Final animation to receiver
    setTimeout(() => {
      packetElement.style.left = 'calc(100% - 50px)';
      addLogEntry(journeyLog, `Packet ${packetIndex + 1} arrived at destination (${receiver})`);
      
      // Remove packet after arrival
      setTimeout(() => {
        packetElement.remove();
        
        // Update reassembly progress
        const progress = Math.floor(((packetIndex + 1) / totalPackets) * 100);
        reassemblyProgress.style.width = `${progress}%`;
        
        // Update packet inspection
        updatePacketInspection(packet, packetIndex, totalPackets);
        
        // If all packets received, show message
        if (packetIndex === totalPackets - 1) {
          setTimeout(() => {
            receivedMessage.innerHTML = `
              <div class="message-header">
                <span class="message-sender">From: ${senderIP.value}</span>
                <span class="message-time">${new Date().toLocaleTimeString()}</span>
              </div>
              <div class="message-text">${messageInput.value}</div>
            `;
            addLogEntry(journeyLog, `All packets received and reassembled successfully`);
            
            // Show confetti celebration
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 }
            });
          }, 500);
        }
      }, 500);
    }, currentPosition);
  }

  function calculatePacketCount(message, size) {
    const sizeMap = { small: 64, medium: 512, large: 1500 };
    const maxPayload = sizeMap[size] || 512;
    return Math.max(1, Math.ceil(message.length / (maxPayload / 4))); // Rough estimation
  }

  function createPackets(message, count) {
    const packets = [];
    const chunkSize = Math.ceil(message.length / count);
    
    for (let i = 0; i < count; i++) {
      const start = i * chunkSize;
      const end = start + chunkSize;
      packets.push({
        id: i,
        data: message.slice(start, end),
        sequence: i,
        total: count
      });
    }
    
    return packets;
  }

  function addLogEntry(logElement, text) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
    logElement.appendChild(entry);
    logElement.scrollTop = logElement.scrollHeight;
  }

  function updatePacketInspection(packet, index, total) {
    // Update packet layers visualization
    document.getElementById('appLayerContent').textContent = `Data: "${packet.data}"`;
    document.getElementById('transportLayerContent').textContent = 
      `TCP Segment\nSeq: ${index}\nTotal: ${total}\nChecksum: 0x${Math.floor(Math.random()*65536).toString(16)}`;
    document.getElementById('networkLayerContent').textContent = 
      `IPv4 Packet\nSource: ${senderIP.value}\nDest: ${receiverIP.value}`;
    document.getElementById('linkLayerContent').textContent = 
      `Ethernet Frame\nSource MAC: ${generateMAC()}\nDest MAC: ${generateMAC()}`;
  }

  function generateMAC() {
    return 'XX:XX:XX:XX:XX:XX'.replace(/X/g, () => Math.floor(Math.random()*16).toString(16));
  }
}

// 4. IPv4 Tools Functions
// 4. IPv4 Tools Functions
function initIPv4Tools() {
  const cidrInput = document.getElementById('cidrInput');
  const calculateBtn = document.getElementById('calculateSubnet');
  const networkAddress = document.getElementById('networkAddress');
  const broadcastAddress = document.getElementById('broadcastAddress');
  const usableHosts = document.getElementById('usableHosts');
  const ipClassDisplay = document.getElementById('ipClassDisplay');
  const ipTypeDisplay = document.getElementById('ipTypeDisplay');
  const subnetMaskDisplay = document.getElementById('subnetMaskDisplay');
  const networkRangeDisplay = document.getElementById('networkRangeDisplay');

  calculateBtn.addEventListener('click', function() {
    const cidr = cidrInput.value.trim();
    if (!validateCIDR(cidr)) {
      alert('Please enter a valid CIDR notation (e.g., 192.168.1.0/24)');
      return;
    }

    const [ip, prefix] = cidr.split('/');
    const prefixLength = parseInt(prefix);
    
    if (prefixLength < 0 || prefixLength > 32) {
      alert('Prefix length must be between 0 and 32');
      return;
    }

    // Calculate all network information
    const subnetMask = calculateSubnetMask(prefixLength);
    const ipClass = getIPClassFromFirstOctet(ip.split('.')[0]);
    const isPrivate = isPrivateIP(ip);
    const networkAddr = calculateNetworkAddress(ip, prefixLength);
    const broadcastAddr = calculateBroadcastAddress(networkAddr, prefixLength);
    const hostsCount = calculateUsableHosts(prefixLength);
    const rangeStart = calculateFirstHost(networkAddr);
    const rangeEnd = calculateLastHost(broadcastAddr);

    // Update the UI with calculated values
    subnetMaskDisplay.textContent = subnetMask;
    ipClassDisplay.textContent = ipClass;
    ipTypeDisplay.textContent = isPrivate ? 'Private' : 'Public';
    ipTypeDisplay.className = isPrivate ? 'private' : 'public';
    networkAddress.textContent = networkAddr;
    broadcastAddress.textContent = broadcastAddr;
    usableHosts.textContent = hostsCount.toLocaleString();
    networkRangeDisplay.textContent = `${rangeStart} - ${rangeEnd}`;
  });

  function validateCIDR(cidr) {
    const parts = cidr.split('/');
    if (parts.length !== 2) return false;
    if (!validateDecimalIP(parts[0])) return false;
    const prefix = parseInt(parts[1]);
    return !isNaN(prefix) && prefix >= 0 && prefix <= 32;
  }

  function calculateSubnetMask(prefixLength) {
    // Create a subnet mask from the prefix length
    const mask = [];
    for (let i = 0; i < 4; i++) {
      const bits = Math.min(8, prefixLength - i * 8);
      mask.push(bits > 0 ? 256 - Math.pow(2, 8 - bits) : 0);
    }
    return mask.join('.');
  }

  function getIPClassFromFirstOctet(firstOctet) {
    const octet = parseInt(firstOctet);
    if (octet >= 1 && octet <= 126) return 'A';
    if (octet === 127) return 'Loopback';
    if (octet >= 128 && octet <= 191) return 'B';
    if (octet >= 192 && octet <= 223) return 'C';
    if (octet >= 224 && octet <= 239) return 'D (Multicast)';
    if (octet >= 240 && octet <= 255) return 'E (Experimental)';
    return 'Unknown';
  }

  function isPrivateIP(ip) {
    const octets = ip.split('.').map(Number);
    // 10.0.0.0/8
    if (octets[0] === 10) return true;
    // 172.16.0.0/12
    if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
    // 192.168.0.0/16
    if (octets[0] === 192 && octets[1] === 168) return true;
    return false;
  }

  function calculateNetworkAddress(ip, prefixLength) {
    const ipParts = ip.split('.').map(Number);
    const maskParts = calculateSubnetMask(prefixLength).split('.').map(Number);
    
    // Perform bitwise AND between IP and subnet mask
    return ipParts.map((part, i) => part & maskParts[i]).join('.');
  }

  function calculateBroadcastAddress(networkAddress, prefixLength) {
    const networkParts = networkAddress.split('.').map(Number);
    const wildcardMask = calculateSubnetMask(prefixLength)
      .split('.')
      .map(octet => 255 - octet);
    
    // Perform bitwise OR between network address and wildcard mask
    return networkParts.map((part, i) => part | wildcardMask[i]).join('.');
  }

  function calculateFirstHost(networkAddress) {
    const parts = networkAddress.split('.');
    parts[3] = parseInt(parts[3]) + 1;
    return parts.join('.');
  }

  function calculateLastHost(broadcastAddress) {
    const parts = broadcastAddress.split('.');
    parts[3] = parseInt(parts[3]) - 1;
    return parts.join('.');
  }

  function calculateUsableHosts(prefixLength) {
    if (prefixLength >= 31) return 0; // /31 and /32 have no usable hosts
    return Math.pow(2, 32 - prefixLength) - 2;
  }
}

// Helper validation functions
function validateDecimalIP(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  for (let part of parts) {
    if (part === '' || isNaN(part)) return false;
    const num = Number(part);
    if (num < 0 || num > 255) return false;
    if (part.length > 1 && part.startsWith('0')) return false;
  }
  return true;
}

function validateBinaryIP(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  for (let part of parts) {
    if (part.length !== 8) return false;
    if (!/^[01]+$/.test(part)) return false;
  }
  return true;
}