/*---------------------------------------------------------------------------------------------
 * Service for managing the conceptual ".projo" file data.
 * This includes Supabase connection details and file-to-milestone mappings.
 *
 * In a real environment, this service would use IFileService to read/write the config file.
 *--------------------------------------------------------------------------------------------*/

/**
 * Defines the structure of the conceptual ".projo" configuration file.
 */
export interface ProjectConfig {
    projectName: string; // New field for project context
    supabase: {
        projectUrl: string;
        anonKey: string;
    };
    // Maps a file path (string) to a Milestone ID (number)
    fileToMilestoneMap: { [filePath: string]: number };
}


/**
 * @class ProjectConfigService
 * Handles the state and persistence of the ProjectConfig.
 */
export class ProjectConfigService {

    private isInitialized: boolean = false; // Tracks if the config has been loaded from file or created
    private projectConfig: ProjectConfig | null = null; // Config can be null if not initialized

    constructor() {
        this.loadConfig();
    }

    /** Mocks loading configuration from the conceptual ".projo" file. */
    public loadConfig(): void {
        console.log("CONFIG SERVICE: Attempting to load .projo configuration file...");

        // Mock check for file existence: 80% chance to find a file, 20% to start uninitialized.
        const mockFileExists = Math.random() < 0.8;

        if (mockFileExists) {
            // Mock data loaded from "file"
            this.projectConfig = {
                projectName: 'FlowKode Core App',
                supabase: {
                    projectUrl: 'https://xyz123.supabase.co',
                    anonKey: 'eyJrZXkifQ' // Mock key
                },
                fileToMilestoneMap: {
                    'src/components/UserHeader.js': 2001,
                    'src/tests/checkout.test.js': 2002,
                    'docs/README.md': 2003
                }
            };
            this.isInitialized = true;
            console.log("CONFIG SERVICE: Configuration loaded successfully (mocked file found).");
        } else {
            this.projectConfig = null;
            this.isInitialized = false;
            console.log("CONFIG SERVICE: No .projo file found. Project requires initialization.");
        }
    }

    /** Mocks saving configuration to the conceptual ".projo" file. */
    public saveConfig(): void {
        if (!this.projectConfig) return;
        const configJson = JSON.stringify(this.projectConfig, null, 2);
        console.log("CONFIG SERVICE: Saving .projo configuration:");
        console.log(configJson);
        // In a real environment, this would write the configuration to disk.
    }

    /** Gets the current project configuration object. */
    public getConfig(): ProjectConfig | null {
        return this.projectConfig;
    }

    /** Gets the initialization status. */
    public getIsInitialized(): boolean {
        return this.isInitialized;
    }

    /**
     * Initializes the project data based on user input, mocking Supabase ID generation.
     * @param projectName The name of the project from the user.
     * @param projectGoal The high-level goal used for initial task generation.
     */
    public initializeProjectData(projectName: string, projectGoal: string): void {
        // Mock generation of Supabase IDs based on a hash of the project name
        const hash = Math.random().toString(36).substring(2, 6);
        const mockSupabaseUrl = `https://${projectName.toLowerCase().replace(/[^a-z0-9]/g, '')}-${hash}.supabase.co`;
        const mockAnonKey = `key_init_${Math.random().toString(36).substring(2, 10)}`;

        this.projectConfig = {
            projectName: projectName,
            supabase: {
                projectUrl: mockSupabaseUrl,
                anonKey: mockAnonKey
            },
            // Mock initial file mappings based on a starting template
            fileToMilestoneMap: {
                'src/app/index.js': 2004,
                'docs/GOAL.md': 2005
            }
        };
        this.isInitialized = true;
        this.saveConfig();
        console.log(`CONFIG SERVICE: Project '${projectName}' initialized. Goal: ${projectGoal}`);
    }

    /** Updates a specific Supabase key value. */
    public updateSupabaseKey(key: 'projectUrl' | 'anonKey', value: string): void {
        if (!this.projectConfig) return;
        this.projectConfig.supabase[key] = value;
    }

    /** Adds or updates a file-to-milestone mapping. */
    public updateFileMapping(filePath: string, milestoneId: number): void {
        if (!this.projectConfig) return;
        this.projectConfig.fileToMilestoneMap[filePath] = milestoneId;
    }

    /** Removes a file-to-milestone mapping. */
    public removeFileMapping(filePath: string): void {
        if (!this.projectConfig) return;
        delete this.projectConfig.fileToMilestoneMap[filePath];
    }
}
