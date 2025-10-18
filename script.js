  
        const { useState, useCallback, useRef, useEffect } = React;
        
        // Cell types
        const CELL_TYPES = {
            EMPTY: 'empty',
            SOURCE: 'source',
            DESTINATION: 'destination',
            WALL: 'wall',
            WEIGHT: 'weight',
            VISITED: 'visited',
            PATH: 'path'
        };
        
        // Speed settings
        const SPEED_SETTINGS = {
            'slow': { name: 'Slow', visitedDelay: 50, pathDelay: 100 },
            'normal': { name: 'Normal', visitedDelay: 20, pathDelay: 60 },
            'fast': { name: 'Fast', visitedDelay: 10, pathDelay: 30 },
            'instant': { name: 'Instant', visitedDelay: 1, pathDelay: 5 }
        };
        
        // Grid size presets
        const GRID_SIZES = {
            'small': { name: 'Small (20×40)', rows: 20, cols: 40, cellSize: 22 },
            'medium': { name: 'Medium (25×50)', rows: 25, cols: 50, cellSize: 20 },
            'large': { name: 'Large (30×60)', rows: 30, cols: 60, cellSize: 18 },
            'huge': { name: 'Huge (35×70)', rows: 35, cols: 70, cellSize: 16 }
        };
        
        // Pathfinding Algorithms
        const bfs = (grid, source, destination, ROWS, COLS) => {
            const visited = [];
            const queue = [[source.row, source.col, []]];
            const visitedSet = new Set();
            const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
            
            while (queue.length > 0) {
                const [row, col, path] = queue.shift();
                const key = `${row},${col}`;
                
                if (visitedSet.has(key)) continue;
                visitedSet.add(key);
                
                const newPath = [...path, [row, col]];
                visited.push([row, col]);
                
                if (row === destination.row && col === destination.col) {
                    return { visited, path: newPath };
                }
                
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS &&
                        !visitedSet.has(`${newRow},${newCol}`) &&
                        grid[newRow][newCol].type !== CELL_TYPES.WALL) {
                        queue.push([newRow, newCol, newPath]);
                    }
                }
            }
            
            return { visited, path: [] };
        };
        
        const dfs = (grid, source, destination, ROWS, COLS) => {
            const visited = [];
            const stack = [[source.row, source.col, []]];
            const visitedSet = new Set();
            const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
            
            while (stack.length > 0) {
                const [row, col, path] = stack.pop();
                const key = `${row},${col}`;
                
                if (visitedSet.has(key)) continue;
                visitedSet.add(key);
                
                const newPath = [...path, [row, col]];
                visited.push([row, col]);
                
                if (row === destination.row && col === destination.col) {
                    return { visited, path: newPath };
                }
                
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS &&
                        !visitedSet.has(`${newRow},${newCol}`) &&
                        grid[newRow][newCol].type !== CELL_TYPES.WALL) {
                        stack.push([newRow, newCol, newPath]);
                    }
                }
            }
            
            return { visited, path: [] };
        };
        
        const dijkstra = (grid, source, destination, ROWS, COLS) => {
            const visited = [];
            const distances = {};
            const previous = {};
            const pq = [[0, source.row, source.col]];
            const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
            
            for (let row = 0; row < ROWS; row++) {
                for (let col = 0; col < COLS; col++) {
                    distances[`${row},${col}`] = Infinity;
                }
            }
            distances[`${source.row},${source.col}`] = 0;
            
            while (pq.length > 0) {
                pq.sort((a, b) => a[0] - b[0]);
                const [dist, row, col] = pq.shift();
                const key = `${row},${col}`;
                
                if (visited.some(([r, c]) => r === row && c === col)) continue;
                visited.push([row, col]);
                
                if (row === destination.row && col === destination.col) {
                    const path = [];
                    let current = key;
                    while (current) {
                        const [r, c] = current.split(',').map(Number);
                        path.unshift([r, c]);
                        current = previous[current];
                    }
                    return { visited, path };
                }
                
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    const newKey = `${newRow},${newCol}`;
                    
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS &&
                        grid[newRow][newCol].type !== CELL_TYPES.WALL) {
                        
                        const weight = grid[newRow][newCol].type === CELL_TYPES.WEIGHT ? 5 : 1;
                        const newDist = dist + weight;
                        
                        if (newDist < distances[newKey]) {
                            distances[newKey] = newDist;
                            previous[newKey] = key;
                            pq.push([newDist, newRow, newCol]);
                        }
                    }
                }
            }
            
            return { visited, path: [] };
        };
        
        const astar = (grid, source, destination, ROWS, COLS) => {
            const visited = [];
            const openSet = [[0, source.row, source.col]];
            const gScore = {};
            const fScore = {};
            const previous = {};
            const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
            
            const heuristic = (row1, col1, row2, col2) => {
                return Math.abs(row1 - row2) + Math.abs(col1 - col2);
            };
            
            for (let row = 0; row < ROWS; row++) {
                for (let col = 0; col < COLS; col++) {
                    gScore[`${row},${col}`] = Infinity;
                    fScore[`${row},${col}`] = Infinity;
                }
            }
            gScore[`${source.row},${source.col}`] = 0;
            fScore[`${source.row},${source.col}`] = heuristic(source.row, source.col, destination.row, destination.col);
            
            while (openSet.length > 0) {
                openSet.sort((a, b) => a[0] - b[0]);
                const [, row, col] = openSet.shift();
                const key = `${row},${col}`;
                
                if (visited.some(([r, c]) => r === row && c === col)) continue;
                visited.push([row, col]);
                
                if (row === destination.row && col === destination.col) {
                    const path = [];
                    let current = key;
                    while (current) {
                        const [r, c] = current.split(',').map(Number);
                        path.unshift([r, c]);
                        current = previous[current];
                    }
                    return { visited, path };
                }
                
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    const newKey = `${newRow},${newCol}`;
                    
                    if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS &&
                        grid[newRow][newCol].type !== CELL_TYPES.WALL) {
                        
                        const weight = grid[newRow][newCol].type === CELL_TYPES.WEIGHT ? 5 : 1;
                        const tentativeGScore = gScore[key] + weight;
                        
                        if (tentativeGScore < gScore[newKey]) {
                            previous[newKey] = key;
                            gScore[newKey] = tentativeGScore;
                            fScore[newKey] = gScore[newKey] + heuristic(newRow, newCol, destination.row, destination.col);
                            
                            if (!openSet.some(([, r, c]) => r === newRow && c === newCol)) {
                                openSet.push([fScore[newKey], newRow, newCol]);
                            }
                        }
                    }
                }
            }
            
            return { visited, path: [] };
        };
        
        const algorithms = {
            'bfs': { name: 'Breadth-First Search (BFS)', func: bfs, description: 'Guarantees shortest path for unweighted graphs' },
            'dfs': { name: 'Depth-First Search (DFS)', func: dfs, description: 'Explores as far as possible along each branch' },
            'dijkstra': { name: "Dijkstra's Algorithm", func: dijkstra, description: 'Finds shortest path considering weights' },
            'astar': { name: 'A* Algorithm', func: astar, description: 'Uses heuristics for efficient pathfinding' }
        };
        
        const generateMaze = (ROWS, COLS) => {
            const maze = [];
            for (let row = 0; row < ROWS; row++) {
                maze[row] = [];
                for (let col = 0; col < COLS; col++) {
                    maze[row][col] = { type: CELL_TYPES.WALL, weight: 1 };
                }
            }
            
            const stack = [];
            const visited = new Set();
            const startRow = 1;
            const startCol = 1;
            
            maze[startRow][startCol].type = CELL_TYPES.EMPTY;
            stack.push([startRow, startCol]);
            visited.add(`${startRow},${startCol}`);
            
            const directions = [[0, 2], [2, 0], [0, -2], [-2, 0]];
            
            while (stack.length > 0) {
                const [row, col] = stack[stack.length - 1];
                const neighbors = [];
                
                for (const [dr, dc] of directions) {
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (newRow > 0 && newRow < ROWS - 1 && newCol > 0 && newCol < COLS - 1 &&
                        !visited.has(`${newRow},${newCol}`)) {
                        neighbors.push([newRow, newCol, row + dr/2, col + dc/2]);
                    }
                }
                
                if (neighbors.length > 0) {
                    const [nextRow, nextCol, wallRow, wallCol] = neighbors[Math.floor(Math.random() * neighbors.length)];
                    maze[nextRow][nextCol].type = CELL_TYPES.EMPTY;
                    maze[wallRow][wallCol].type = CELL_TYPES.EMPTY;
                    visited.add(`${nextRow},${nextCol}`);
                    stack.push([nextRow, nextCol]);
                } else {
                    stack.pop();
                }
            }
            
            return maze;
        };
        
        const PathfindingVisualizer = () => {
            const [gridSize, setGridSize] = useState('medium');
            const [speed, setSpeed] = useState('normal');
            const [selectedAlgorithm, setSelectedAlgorithm] = useState('astar');
            const [isVisualizing, setIsVisualizing] = useState(false);
            const [isDragging, setIsDragging] = useState(false);
            const [dragMode, setDragMode] = useState('wall');
            const [draggedNode, setDraggedNode] = useState(null);
            const [stats, setStats] = useState({ visited: 0, pathLength: 0, time: 0 });
            const timeoutsRef = useRef([]);
            
            const currentGridSize = GRID_SIZES[gridSize];
            const ROWS = currentGridSize.rows;
            const COLS = currentGridSize.cols;
            
            const [grid, setGrid] = useState([]);
            const [source, setSource] = useState({ row: 0, col: 0 });
            const [destination, setDestination] = useState({ row: 0, col: 0 });
            
            // Initialize grid whenever size changes
            useEffect(() => {
                const newGrid = [];
                for (let row = 0; row < ROWS; row++) {
                    newGrid[row] = [];
                    for (let col = 0; col < COLS; col++) {
                        newGrid[row][col] = {
                            type: CELL_TYPES.EMPTY,
                            weight: 1
                        };
                    }
                }
                
                const newSource = { row: Math.floor(ROWS/2), col: Math.floor(COLS/4) };
                const newDestination = { row: Math.floor(ROWS/2), col: Math.floor(3*COLS/4) };
                
                newGrid[newSource.row][newSource.col].type = CELL_TYPES.SOURCE;
                newGrid[newDestination.row][newDestination.col].type = CELL_TYPES.DESTINATION;
                
                setGrid(newGrid);
                setSource(newSource);
                setDestination(newDestination);
                setStats({ visited: 0, pathLength: 0, time: 0 });
            }, [gridSize, ROWS, COLS]);
            
            const clearBoard = () => {
                timeoutsRef.current.forEach(timeout => clearTimeout(timeout));
                timeoutsRef.current = [];
                
                const newGrid = [];
                for (let row = 0; row < ROWS; row++) {
                    newGrid[row] = [];
                    for (let col = 0; col < COLS; col++) {
                        newGrid[row][col] = {
                            type: CELL_TYPES.EMPTY,
                            weight: 1
                        };
                    }
                }
                newGrid[source.row][source.col].type = CELL_TYPES.SOURCE;
                newGrid[destination.row][destination.col].type = CELL_TYPES.DESTINATION;
                setGrid(newGrid);
                setIsVisualizing(false);
                setStats({ visited: 0, pathLength: 0, time: 0 });
            };
            
            const clearPath = () => {
                timeoutsRef.current.forEach(timeout => clearTimeout(timeout));
                timeoutsRef.current = [];
                
                setGrid(prevGrid => {
                    const newGrid = prevGrid.map(row =>
                        row.map(cell => ({
                            ...cell,
                            type: cell.type === CELL_TYPES.VISITED || cell.type === CELL_TYPES.PATH
                                ? CELL_TYPES.EMPTY
                                : cell.type
                        }))
                    );
                    return newGrid;
                });
                setIsVisualizing(false);
                setStats({ visited: 0, pathLength: 0, time: 0 });
            };
            
            const createMaze = () => {
                if (isVisualizing) return;
                const maze = generateMaze(ROWS, COLS);
                maze[source.row][source.col].type = CELL_TYPES.SOURCE;
                maze[destination.row][destination.col].type = CELL_TYPES.DESTINATION;
                setGrid(maze);
                setStats({ visited: 0, pathLength: 0, time: 0 });
            };
            
            const handleCellClick = (row, col) => {
                if (isVisualizing || !grid.length) return;
                
                const cell = grid[row][col];
                
                if (cell.type === CELL_TYPES.SOURCE) {
                    setDraggedNode('source');
                    return;
                }
                
                if (cell.type === CELL_TYPES.DESTINATION) {
                    setDraggedNode('destination');
                    return;
                }
                
                setGrid(prevGrid => {
                    const newGrid = [...prevGrid];
                    const currentCell = newGrid[row][col];
                    
                    if (dragMode === 'wall') {
                        newGrid[row][col] = {
                            ...currentCell,
                            type: currentCell.type === CELL_TYPES.WALL ? CELL_TYPES.EMPTY : CELL_TYPES.WALL
                        };
                    } else if (dragMode === 'weight') {
                        newGrid[row][col] = {
                            ...currentCell,
                            type: currentCell.type === CELL_TYPES.WEIGHT ? CELL_TYPES.EMPTY : CELL_TYPES.WEIGHT,
                            weight: currentCell.type === CELL_TYPES.WEIGHT ? 1 : 5
                        };
                    }
                    
                    return newGrid;
                });
            };
            
            const handleCellMouseDown = (row, col) => {
                if (isVisualizing) return;
                setIsDragging(true);
                handleCellClick(row, col);
            };
            
            const handleCellMouseEnter = (row, col) => {
                if (!isDragging || isVisualizing || !grid.length) return;
                
                if (draggedNode) {
                    if (grid[row] && grid[row][col] && 
                        (grid[row][col].type === CELL_TYPES.EMPTY || 
                         grid[row][col].type === CELL_TYPES.VISITED || 
                         grid[row][col].type === CELL_TYPES.PATH)) {
                        
                        setGrid(prevGrid => {
                            const newGrid = [...prevGrid];
                            
                            if (draggedNode === 'source') {
                                newGrid[source.row][source.col] = { 
                                    ...newGrid[source.row][source.col], 
                                    type: CELL_TYPES.EMPTY 
                                };
                                newGrid[row][col] = { 
                                    ...newGrid[row][col], 
                                    type: CELL_TYPES.SOURCE 
                                };
                                setSource({ row, col });
                            } else if (draggedNode === 'destination') {
                                newGrid[destination.row][destination.col] = { 
                                    ...newGrid[destination.row][destination.col], 
                                    type: CELL_TYPES.EMPTY 
                                };
                                newGrid[row][col] = { 
                                    ...newGrid[row][col], 
                                    type: CELL_TYPES.DESTINATION 
                                };
                                setDestination({ row, col });
                            }
                            
                            return newGrid;
                        });
                    }
                } else {
                    handleCellClick(row, col);
                }
            };
            
            const handleMouseUp = () => {
                setIsDragging(false);
                setDraggedNode(null);
            };
            
            const visualize = async () => {
                if (isVisualizing || !grid.length) return;
                
                clearPath();
                setIsVisualizing(true);
                const startTime = performance.now();
                
                const algorithm = algorithms[selectedAlgorithm];
                const result = algorithm.func(grid, source, destination, ROWS, COLS);
                
                const speedSetting = SPEED_SETTINGS[speed];
                
                // Animate visited nodes
                for (let i = 0; i < result.visited.length; i++) {
                    const timeout = setTimeout(() => {
                        const [row, col] = result.visited[i];
                        if (row === source.row && col === source.col) return;
                        if (row === destination.row && col === destination.col) return;
                        
                        setGrid(prevGrid => {
                            const newGrid = [...prevGrid];
                            if (newGrid[row] && newGrid[row][col] && 
                                newGrid[row][col].type !== CELL_TYPES.WALL && 
                                newGrid[row][col].type !== CELL_TYPES.WEIGHT) {
                                newGrid[row][col] = { ...newGrid[row][col], type: CELL_TYPES.VISITED };
                            }
                            return newGrid;
                        });
                    }, i * speedSetting.visitedDelay);
                    
                    timeoutsRef.current.push(timeout);
                }
                
                // Animate shortest path
                if (result.path.length > 0) {
                    for (let i = 1; i < result.path.length - 1; i++) {
                        const timeout = setTimeout(() => {
                            const [row, col] = result.path[i];
                            
                            setGrid(prevGrid => {
                                const newGrid = [...prevGrid];
                                if (newGrid[row] && newGrid[row][col]) {
                                    newGrid[row][col] = { ...newGrid[row][col], type: CELL_TYPES.PATH };
                                }
                                return newGrid;
                            });
                        }, result.visited.length * speedSetting.visitedDelay + i * speedSetting.pathDelay);
                        
                        timeoutsRef.current.push(timeout);
                    }
                    
                    const finalTimeout = setTimeout(() => {
                        const endTime = performance.now();
                        setStats({
                            visited: result.visited.length,
                            pathLength: result.path.length,
                            time: Math.round(endTime - startTime)
                        });
                        setIsVisualizing(false);
                    }, result.visited.length * speedSetting.visitedDelay + result.path.length * speedSetting.pathDelay);
                    
                    timeoutsRef.current.push(finalTimeout);
                } else {
                    const timeout = setTimeout(() => {
                        const endTime = performance.now();
                        setStats({
                            visited: result.visited.length,
                            pathLength: 0,
                            time: Math.round(endTime - startTime)
                        });
                        setIsVisualizing(false);
                    }, result.visited.length * speedSetting.visitedDelay);
                    
                    timeoutsRef.current.push(timeout);
                }
            };
            
            const getCellContent = (cell, row, col) => {
                if (row === source.row && col === source.col) return '🚗';
                if (row === destination.row && col === destination.col) return '🏠';
                if (cell && cell.type === CELL_TYPES.WEIGHT) return 'W';
                return '';
            };
            
            const getCellClass = (cell, row, col) => {
                if (row === source.row && col === source.col) return 'grid-cell cell-source';
                if (row === destination.row && col === destination.col) return 'grid-cell cell-destination';
                if (!cell) return 'grid-cell cell-empty';
                return `grid-cell cell-${cell.type}`;
            };
            
            const getCellStyle = () => ({
                width: `${currentGridSize.cellSize}px`,
                height: `${currentGridSize.cellSize}px`,
                fontSize: `${Math.max(10, currentGridSize.cellSize * 0.6)}px`
            });
            
            if (!grid.length) {
                return React.createElement('div', { className: "text-center" }, 
                    React.createElement('h3', null, 'Loading...')
                );
            }
            
            return React.createElement('div', { className: "w-100", onMouseUp: handleMouseUp },
                React.createElement('h1', { className: "title" }, '🎯 Pathfinding Visualizer'),
                
                // Main Controls
                React.createElement('div', { className: "controls" },
                    React.createElement('div', { className: "row g-4" },
                        // Algorithm Selection
                        React.createElement('div', { className: "col-lg-3 col-md-6" },
                            React.createElement('div', { className: "control-group" },
                                React.createElement('label', { className: "control-label" }, '🧠 Algorithm'),
                                React.createElement('select', {
                                    className: "form-select form-select-custom",
                                    value: selectedAlgorithm,
                                    onChange: (e) => setSelectedAlgorithm(e.target.value),
                                    disabled: isVisualizing
                                },
                                    Object.entries(algorithms).map(([key, alg]) =>
                                        React.createElement('option', { key: key, value: key }, alg.name)
                                    )
                                )
                            )
                        ),
                        
                        // Grid Size Selection
                        React.createElement('div', { className: "col-lg-3 col-md-6" },
                            React.createElement('div', { className: "control-group" },
                                React.createElement('label', { className: "control-label" }, '📐 Grid Size'),
                                React.createElement('select', {
                                    className: "form-select form-select-custom",
                                    value: gridSize,
                                    onChange: (e) => setGridSize(e.target.value),
                                    disabled: isVisualizing
                                },
                                    Object.entries(GRID_SIZES).map(([key, size]) =>
                                        React.createElement('option', { key: key, value: key }, size.name)
                                    )
                                )
                            )
                        ),
                        
                        // Speed Control
                        React.createElement('div', { className: "col-lg-3 col-md-6" },
                            React.createElement('div', { className: "control-group" },
                                React.createElement('label', { className: "control-label" }, '⚡ Speed'),
                                React.createElement('select', {
                                    className: "form-select form-select-custom",
                                    value: speed,
                                    onChange: (e) => setSpeed(e.target.value),
                                    disabled: isVisualizing
                                },
                                    Object.entries(SPEED_SETTINGS).map(([key, speedSetting]) =>
                                        React.createElement('option', { key: key, value: key }, speedSetting.name)
                                    )
                                )
                            )
                        ),
                        
                        // Draw Mode
                        React.createElement('div', { className: "col-lg-3 col-md-6" },
                            React.createElement('div', { className: "control-group" },
                                React.createElement('label', { className: "control-label" }, '✏️ Draw Mode'),
                                React.createElement('div', { className: "btn-group w-100", role: "group" },
                                    React.createElement('input', {
                                        type: "radio",
                                        className: "btn-check",
                                        name: "dragMode",
                                        id: "wall-mode",
                                        checked: dragMode === 'wall',
                                        onChange: () => setDragMode('wall')
                                    }),
                                    React.createElement('label', { className: "btn btn-outline-dark", htmlFor: "wall-mode" }, '🧱'),
                                    
                                    React.createElement('input', {
                                        type: "radio",
                                        className: "btn-check",
                                        name: "dragMode",
                                        id: "weight-mode",
                                        checked: dragMode === 'weight',
                                        onChange: () => setDragMode('weight')
                                    }),
                                    React.createElement('label', { className: "btn btn-outline-warning", htmlFor: "weight-mode" }, '⚖️')
                                )
                            )
                        )
                    ),
                    
                    // Action Buttons
                    React.createElement('div', { className: "row mt-4" },
                        React.createElement('div', { className: "col-12 text-center" },
                            React.createElement('button', {
                                className: "btn btn-custom btn-primary-custom",
                                onClick: visualize,
                                disabled: isVisualizing
                            }, isVisualizing ? '🔄 Visualizing...' : '▶️ Start Visualization'),
                            
                            React.createElement('button', {
                                className: "btn btn-custom btn-secondary-custom",
                                onClick: clearPath,
                                disabled: isVisualizing
                            }, '🧹 Clear Path'),
                            
                            React.createElement('button', {
                                className: "btn btn-custom btn-danger-custom",
                                onClick: clearBoard,
                                disabled: isVisualizing
                            }, '🗑️ Clear Board'),
                            
                            React.createElement('button', {
                                className: "btn btn-custom btn-success-custom",
                                onClick: createMaze,
                                disabled: isVisualizing
                            }, '🌟 Generate Maze')
                        )
                    )
                ),
                
                // Stats Panel
                stats.visited > 0 && React.createElement('div', { className: "stats-panel" },
                    React.createElement('div', { className: "stats-item" },
                        React.createElement('span', { className: "stats-number" }, stats.visited),
                        React.createElement('span', { className: "stats-label" }, 'Nodes Visited')
                    ),
                    React.createElement('div', { className: "stats-item" },
                        React.createElement('span', { className: "stats-number" }, stats.pathLength || 'No Path'),
                        React.createElement('span', { className: "stats-label" }, 'Path Length')
                    ),
                    React.createElement('div', { className: "stats-item" },
                        React.createElement('span', { className: "stats-number" }, `${stats.time}ms`),
                        React.createElement('span', { className: "stats-label" }, 'Execution Time')
                    )
                ),
                
                // Legend
                React.createElement('div', { className: "legend" },
                    React.createElement('h5', null, '🗺️ Legend'),
                    React.createElement('div', { className: "d-flex flex-wrap justify-content-center" },
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-source" }, '🚗'),
                            React.createElement('span', { className: "legend-text" }, 'Start Point')
                        ),
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-destination" }, '🏠'),
                            React.createElement('span', { className: "legend-text" }, 'End Point')
                        ),
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-wall" }),
                            React.createElement('span', { className: "legend-text" }, 'Wall')
                        ),
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-weight" }, 'W'),
                            React.createElement('span', { className: "legend-text" }, 'Weight (5x)')
                        ),
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-visited" }),
                            React.createElement('span', { className: "legend-text" }, 'Visited')
                        ),
                        React.createElement('div', { className: "legend-item" },
                            React.createElement('div', { className: "legend-color cell-path" }),
                            React.createElement('span', { className: "legend-text" }, 'Path')
                        )
                    )
                ),
                
                // Info Panel
                React.createElement('div', { className: "info-panel" },
                    React.createElement('h5', null, '📋 Instructions'),
                    React.createElement('ul', null,
                        React.createElement('li', null, '🎯 Drag the car (🚗) and house (🏠) to set start and end points'),
                        React.createElement('li', null, '🖱️ Click and drag to draw walls or add weighted nodes'),
                        React.createElement('li', null, '⚙️ Choose your algorithm, grid size, and animation speed'),
                        React.createElement('li', null, '▶️ Click "Start Visualization" to watch the magic happen!')
                    )
                ),
                
                // Current Algorithm Info
                React.createElement('div', { className: "info-panel" },
                    React.createElement('h5', null, `🔍 ${algorithms[selectedAlgorithm].name}`),
                    React.createElement('p', null, algorithms[selectedAlgorithm].description)
                ),
                
                // Grid
                React.createElement('div', { className: "d-flex justify-content-center mt-4" },
                    React.createElement('div', { className: "grid-container" },
                        grid.map((row, rowIndex) =>
                            React.createElement('div', { key: rowIndex, className: "grid-row" },
                                row.map((cell, colIndex) =>
                                    React.createElement('div', {
                                        key: `${rowIndex}-${colIndex}`,
                                        className: getCellClass(cell, rowIndex, colIndex),
                                        style: getCellStyle(),
                                        onMouseDown: () => handleCellMouseDown(rowIndex, colIndex),
                                        onMouseEnter: () => handleCellMouseEnter(rowIndex, colIndex)
                                    }, getCellContent(cell, rowIndex, colIndex))
                                )
                            )
                        )
                    )
                )
            );
        };
        
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(React.createElement(PathfindingVisualizer));
  